-- Additive migration: execute in the EXISTING Supabase project's SQL Editor.
begin;
create table if not exists public.team_guests (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.team_guests enable row level security;
revoke all on public.team_guests from anon, authenticated, public;
grant select on public.team_guests to authenticated;
drop policy if exists "own guest membership" on public.team_guests;
create policy "own guest membership" on public.team_guests for select to authenticated
using (user_id = (select auth.uid()));
drop policy if exists "guests read plan" on public.team_plan;
create policy "guests read plan" on public.team_plan for select to authenticated
using (exists(select 1 from public.team_guests where user_id=(select auth.uid())));
drop policy if exists "deny guest writes" on public.team_plan;
create policy "deny guest writes" on public.team_plan as restrictive for update to authenticated
using (not exists(select 1 from public.team_guests where user_id=(select auth.uid())))
with check (not exists(select 1 from public.team_guests where user_id=(select auth.uid())));
commit;
-- Create a separate Auth user with confirmed email and private password.
-- Never add guests to team_members. Replace UUID, then execute:
-- insert into public.team_guests(user_id) values ('GUEST-UUID') on conflict do nothing;
-- To revoke: delete from public.team_guests where user_id='GUEST-UUID';
