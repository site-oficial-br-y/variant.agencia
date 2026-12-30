-- Curso Honk Ponk: quem pagou e a liberação automática.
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

alter table public.course_access enable row level security;
revoke all on public.course_access from anon, authenticated;
grant select on public.course_access to authenticated;
grant all on public.course_access to service_role;
create policy "ver o proprio acesso" on public.course_access
  for select to authenticated using (user_id = auth.uid());

-- Tudo na mesma transação: ou a pessoa recebe tudo o que pagou, ou nada é gravado
-- e o Mercado Pago avisa de novo. O pagamento repetido para no índice único.
create function public.libera_curso(p_user uuid, p_opcao text, p_pagamento text, p_valor integer)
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
      v_vence := v_vence + interval '1 month'; -- mantém o plano que já está valendo
    else
      v_plano := 'freelancer';
      v_vence := now() + interval '1 month';
    end if;

    update public.users_profiles set plan = v_plano, plan_expires_at = v_vence where id = p_user;
    insert into public.subscriptions (user_id, plan, mp_subscription_id, status)
    values (p_user, v_plano, p_pagamento, 'active')
    on conflict (user_id) do update
      set plan = excluded.plan, mp_subscription_id = excluded.mp_subscription_id, status = 'active';
  end if;
  return 'liberado';
end $$;

revoke all on function public.libera_curso(uuid, text, text, integer) from public, anon, authenticated;
grant execute on function public.libera_curso(uuid, text, text, integer) to service_role;

commit;
