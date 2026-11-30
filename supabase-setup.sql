-- Supabase SQL Editor: einmal auf einem neuen Projekt ausführen.
begin;
create table if not exists public.team_members (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.team_plan (
  id integer primary key check (id=1),
  payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=1000000),
  revision bigint not null default 0,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.team_members enable row level security;
alter table public.team_plan enable row level security;
revoke all on public.team_members, public.team_plan from anon, authenticated, public;
grant select on public.team_members to authenticated;
grant select on public.team_plan to authenticated;
grant update(payload) on public.team_plan to authenticated;
drop policy if exists "own membership" on public.team_members;
create policy "own membership" on public.team_members for select to authenticated
using (user_id = (select auth.uid()));
drop policy if exists "members read plan" on public.team_plan;
create policy "members read plan" on public.team_plan for select to authenticated
using (exists(select 1 from public.team_members where user_id=(select auth.uid())));
drop policy if exists "members update plan" on public.team_plan;
create policy "members update plan" on public.team_plan for update to authenticated
using (exists(select 1 from public.team_members where user_id=(select auth.uid())))
with check (exists(select 1 from public.team_members where user_id=(select auth.uid())));
create or replace function public.team_plan_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end; $$;
drop trigger if exists team_plan_revision_trigger on public.team_plan;
create trigger team_plan_revision_trigger before update of payload on public.team_plan
for each row execute function public.team_plan_revision();
insert into public.team_plan(id,payload) values (1,'{}'::jsonb) on conflict (id) do nothing;
commit;
-- Anschließend die drei Benutzer in Authentication > Users anlegen.
-- Jeweils die echte Benutzer-UUID aus dem Dashboard einsetzen und ausführen:
-- insert into public.team_members(user_id) values ('UUID-HIER') on conflict do nothing;
-- Öffentliche Registrierung unter Authentication deaktivieren.
