create table if not exists public.pagamentos_processados (
  mp_payment_id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  referencia text not null,
  valor_centavos integer,
  created_at timestamptz not null default now()
);
alter table public.pagamentos_processados enable row level security;
revoke all on public.pagamentos_processados from anon, authenticated;
grant select, insert on public.pagamentos_processados to service_role;

insert into public.pagamentos_processados (mp_payment_id, user_id, referencia, created_at)
select mp_subscription_id, user_id, 'anterior', coalesce(updated_at, now())
from public.subscriptions where mp_subscription_id is not null
on conflict do nothing;

-- Registra o pagamento e libera na mesma transação: aviso repetido do Mercado Pago
-- não soma de novo, e falha no meio desfaz tudo para o próximo aviso tentar outra vez.
create or replace function public.processa_pagamento(
  p_pagamento text, p_user uuid, p_tipo text, p_quantidade integer, p_valor integer, p_precos jsonb
) returns text language plpgsql security definer set search_path = '' as $$
declare
  v public.users_profiles%rowtype;
  v_sobra interval := interval '0';
begin
  select * into v from public.users_profiles where id = p_user for update;
  if not found then return 'sem_usuario'; end if;

  insert into public.pagamentos_processados (mp_payment_id, user_id, referencia, valor_centavos)
  values (p_pagamento, p_user, p_tipo || '|' || p_quantidade, p_valor) on conflict do nothing;
  if not found then return 'repetido'; end if;

  if p_tipo = 'coins' then
    insert into public.coin_purchases (user_id, email, coins, amount_cents, mp_payment_id)
    values (p_user, v.email, p_quantidade, p_valor, p_pagamento)
    on conflict (mp_payment_id) where mp_payment_id is not null do nothing;
    if not found then return 'repetido'; end if;
    update public.users_profiles set honk_coins = coalesce(honk_coins, 0) + p_quantidade where id = p_user;
    return 'ok';
  end if;

  -- Trocar de plano converte o tempo que sobrou pelo preço: um ano de Freelancer
  -- não pode virar um ano de Empresa pagando um mês.
  if v.plan <> 'free' and v.team_owner_id is null and v.plan_expires_at > now() then
    v_sobra := v.plan_expires_at - now();
    if v.plan <> p_tipo then
      v_sobra := v_sobra * ((p_precos ->> v.plan)::float8 / (p_precos ->> p_tipo)::float8);
    end if;
  end if;

  update public.users_profiles
  set plan = p_tipo, team_owner_id = null,
      plan_expires_at = now() + v_sobra + make_interval(months => p_quantidade)
  where id = p_user;
  insert into public.subscriptions (user_id, plan, mp_subscription_id, status)
  values (p_user, p_tipo, p_pagamento, 'active')
  on conflict (user_id) do update set plan = excluded.plan, mp_subscription_id = excluded.mp_subscription_id, status = 'active', updated_at = now();
  return 'ok';
end $$;
revoke all on function public.processa_pagamento(text, uuid, text, integer, integer, jsonb) from public, anon, authenticated;
grant execute on function public.processa_pagamento(text, uuid, text, integer, integer, jsonb) to service_role;
