-- Trava o que o cliente logado pode mudar no proprio perfil.
-- Webhook, admin e SQL do painel (service_role/postgres) nao sao afetados.
create or replace function public.protege_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  convite_ok boolean := false;
begin
  if coalesce(current_setting('role', true), '') not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.plan := 'free';
    new.plan_expires_at := null;
    new.team_owner_id := null;
    new.honk_coins := 0;
    new.searches_today := 0;
    return new;
  end if;

  new.id := old.id;
  new.email := old.email;
  new.created_at := old.created_at;
  new.honk_coins := greatest(0, least(coalesce(new.honk_coins, 0), coalesce(old.honk_coins, 0)));

  if new.plan = 'enterprise' and new.team_owner_id is not null
     and new.team_owner_id is distinct from old.team_owner_id and new.team_owner_id <> old.id then
    select exists (
      select 1 from public.team_members t
      join public.users_profiles dono on dono.id = t.owner_id
      where t.owner_id = new.team_owner_id
        and lower(t.member_email) = lower(auth.jwt() ->> 'email')
        and dono.plan = 'enterprise' and dono.team_owner_id is null
        and (dono.plan_expires_at is null or dono.plan_expires_at > now())
    ) into convite_ok;
  end if;

  if convite_ok then
    new.plan_expires_at := old.plan_expires_at;
  elsif new.plan = 'free' and old.plan is distinct from 'free' then
    new.plan_expires_at := null;
    new.team_owner_id := null;
  else
    new.plan := old.plan;
    new.plan_expires_at := old.plan_expires_at;
    new.team_owner_id := old.team_owner_id;
  end if;

  if new.searches_today is distinct from old.searches_today
     or new.searches_reset_at is distinct from old.searches_reset_at then
    if old.searches_reset_at is null or now() > old.searches_reset_at then
      new.searches_today := greatest(1, coalesce(new.searches_today, 1));
      new.searches_reset_at := (date_trunc('day', now() at time zone 'America/Sao_Paulo') + interval '1 day') at time zone 'America/Sao_Paulo';
    else
      new.searches_today := greatest(coalesce(new.searches_today, 0), coalesce(old.searches_today, 0));
      new.searches_reset_at := old.searches_reset_at;
    end if;
  end if;
  return new;
end $$;

revoke all on function public.protege_perfil() from public, anon, authenticated;

drop trigger if exists protege_perfil on public.users_profiles;
create trigger protege_perfil before insert or update on public.users_profiles
  for each row execute function public.protege_perfil();

-- Assinatura: so o webhook grava. O usuario continua lendo a dele.
drop policy if exists "update own subscription" on public.subscriptions;
drop policy if exists "upsert own subscription" on public.subscriptions;

-- Equipe: convidar e remover ja passam pelo servidor. O convidado so muda o status.
revoke insert, update, delete on public.team_members from anon, authenticated;
grant update (status) on public.team_members to authenticated;
