create table public.levelup_profiles (
  owner uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  revision bigint not null default 1
);
alter table public.levelup_profiles enable row level security;
revoke all on public.levelup_profiles from anon, authenticated;
grant select, insert, update (data, revision) on public.levelup_profiles to authenticated;
create policy own_profile on public.levelup_profiles for all to authenticated
  using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);
