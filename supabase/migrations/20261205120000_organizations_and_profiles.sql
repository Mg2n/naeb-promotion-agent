-- Prompt 0.2: organizations and profiles, isolated per organization by RLS.

create type public.user_role as enum ('hr_admin', 'manager', 'committee', 'viewer');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);

-- One row per auth user. Created by NaebAI staff or an hr_admin (later
-- prompts), never by the user signing up, so nobody can pick their own
-- organization or role.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  organization_id uuid not null references public.organizations (id) on delete restrict,
  full_name text,
  role public.user_role not null default 'viewer',
  created_at timestamptz not null default now()
);

create index profiles_organization_id_idx on public.profiles (organization_id);

-- The signed-in user's organization. SECURITY DEFINER so policies on
-- profiles can call it without recursing into their own RLS check.
create function public.current_organization_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select organization_id from public.profiles where id = auth.uid()
$$;

revoke execute on function public.current_organization_id() from public, anon;
grant execute on function public.current_organization_id() to authenticated;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;

-- Signed-out visitors get nothing.
revoke all on public.organizations from anon;
revoke all on public.profiles from anon;

-- Writes to organizations and profiles go through the service role for now.
revoke insert, update, delete on public.organizations from authenticated;
revoke insert, update, delete on public.profiles from authenticated;
-- Users may edit only their own display name.
grant update (full_name) on public.profiles to authenticated;

create policy "organizations: members read their own"
  on public.organizations for select
  to authenticated
  using (id = (select public.current_organization_id()));

create policy "profiles: members read their organization"
  on public.profiles for select
  to authenticated
  using (organization_id = (select public.current_organization_id()));

create policy "profiles: users update their own name"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
