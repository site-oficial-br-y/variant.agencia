create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; grant usage on schema auth,public to anon,authenticated,service_role;
create table auth.users(id uuid primary key,email text);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.uid',true),'')::uuid$$;
grant execute on function auth.uid() to public; grant select on auth.users to service_role;
create table users_profiles(id uuid primary key references auth.users(id) on delete cascade,email text not null,plan text not null default 'free' check(plan in('free','freelancer','agency','enterprise')),searches_today int not null default 0,searches_reset_at timestamptz not null default now(),team_owner_id uuid,honk_coins int default 0,plan_expires_at timestamptz);
create table subscriptions(id uuid primary key default gen_random_uuid(),user_id uuid not null unique references users_profiles(id),plan text not null check(plan in('freelancer','agency','enterprise')),mp_subscription_id text,status text not null default 'active',created_at timestamptz default now(),updated_at timestamptz default now());
create table coin_purchases(id uuid primary key default gen_random_uuid(),user_id uuid,email text,coins int,amount_cents int,mp_payment_id text unique);
alter table users_profiles enable row level security; create policy s on users_profiles for select to authenticated using(auth.uid()=id);
grant select on users_profiles to authenticated; grant all on all tables in schema public to service_role;
-- como no Supabase: tabela nova nasce liberada para os papéis da API
alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
alter default privileges in schema public grant execute on functions to anon,authenticated,service_role;
