-- Curso Honk Ponk: quem pagou, liberação, estorno e progresso do aluno.
-- Rodar uma vez no Supabase, ANTES de publicar o código. Não altera nada que já existe.
begin;

create table public.course_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opcao text not null check (opcao in ('curso','kit')),
  amount_cents integer,
  mp_payment_id text not null unique,
  status text not null default 'ativo' check (status in ('ativo','estornado')),
  created_at timestamptz not null default now()
);
create index course_access_user_id_idx on public.course_access (user_id);

-- Quem abriu o pagamento. Serve para o site procurar a compra sozinho se o aviso do
-- Mercado Pago não chegar e a pessoa tiver fechado a página.
create table public.course_pedidos (
  user_id uuid primary key references auth.users(id) on delete cascade,
  aberto_em timestamptz not null default now()
);

create table public.course_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dados jsonb not null default '{}'::jsonb check (pg_column_size(dados) < 20000),
  updated_at timestamptz not null default now()
);

alter table public.course_access enable row level security;
alter table public.course_pedidos enable row level security;
alter table public.course_progress enable row level security;
revoke all on public.course_access, public.course_pedidos, public.course_progress from anon, authenticated;
grant all on public.course_access, public.course_pedidos, public.course_progress to service_role;
grant select on public.course_access to authenticated;
grant select, insert, update on public.course_progress to authenticated;
create policy "ver o proprio acesso" on public.course_access
  for select to authenticated using (user_id = auth.uid());
create policy "proprio progresso" on public.course_progress
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Tudo na mesma transação: ou a pessoa recebe tudo o que pagou, ou nada é gravado
-- e o Mercado Pago avisa de novo. O pagamento repetido para no índice único.
-- Quem tem plano maior recebe o mesmo valor em dias, nunca um mês cheio do plano mais caro.
create function public.libera_curso(p_user uuid, p_opcao text, p_pagamento text, p_valor integer, p_precos jsonb)
returns text language plpgsql set search_path = '' as $$
declare
  v_plano text;
  v_vence timestamptz;
begin
  insert into public.course_access (user_id, opcao, amount_cents, mp_payment_id)
  values (p_user, p_opcao, p_valor, p_pagamento)
  on conflict (mp_payment_id) do nothing;
  if not found then return 'repetido'; end if;

  if p_opcao = 'kit' then
    insert into public.users_profiles (id, email)
    select u.id, u.email from auth.users u where u.id = p_user
    on conflict (id) do nothing;

    select plan, plan_expires_at into v_plano, v_vence
    from public.users_profiles where id = p_user for update;

    if v_plano <> 'free' and v_vence is null then
      return 'liberado'; -- plano sem vencimento: não há o que somar
    elsif v_plano <> 'free' and v_vence > now() then
      v_vence := v_vence + interval '1 month' * ((p_precos ->> 'freelancer')::float8 / (p_precos ->> v_plano)::float8);
      update public.users_profiles set plan_expires_at = v_vence where id = p_user;
    else
      v_plano := 'freelancer';
      update public.users_profiles
      set plan = v_plano, team_owner_id = null, plan_expires_at = now() + interval '1 month' where id = p_user;
    end if;

    insert into public.subscriptions (user_id, plan, mp_subscription_id, status)
    values (p_user, v_plano, p_pagamento, 'active')
    on conflict (user_id) do update
      set plan = excluded.plan, mp_subscription_id = excluded.mp_subscription_id, status = 'active';
  end if;
  return 'liberado';
end $$;

-- Dinheiro devolvido: fecha o curso e, no combo, tira também o mês de Honk Ponk. Uma vez só.
create function public.estorna_curso(p_pagamento text, p_precos jsonb)
returns text language plpgsql set search_path = '' as $$
declare
  v_user uuid;
  v_opcao text;
begin
  update public.course_access set status = 'estornado'
  where mp_payment_id = p_pagamento and status = 'ativo' returning user_id, opcao into v_user, v_opcao;
  if not found then return 'nada'; end if;
  if v_opcao = 'kit' then
    update public.users_profiles
    set plan_expires_at = plan_expires_at - interval '1 month' * ((p_precos ->> 'freelancer')::float8 / (p_precos ->> plan)::float8)
    where id = v_user and plan <> 'free' and plan_expires_at is not null;
  end if;
  return 'estornado';
end $$;

revoke all on function public.libera_curso(uuid, text, text, integer, jsonb) from public, anon, authenticated;
revoke all on function public.estorna_curso(text, jsonb) from public, anon, authenticated;
grant execute on function public.libera_curso(uuid, text, text, integer, jsonb) to service_role;
grant execute on function public.estorna_curso(text, jsonb) to service_role;

commit;
