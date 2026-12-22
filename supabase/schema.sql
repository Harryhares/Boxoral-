-- BOXORAL multi-tenant issue reporting schema.
-- Apply in a Supabase SQL editor only after creating/authenticating institution users.
create extension if not exists pgcrypto;

create type public.member_role as enum ('reporter', 'staff', 'admin');
create type public.record_type as enum ('issue', 'suggestion');
create type public.record_status as enum ('submitted', 'under_review', 'in_progress', 'resolved');
create type public.record_priority as enum ('low', 'medium', 'high');

create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  institution_id uuid not null references public.institutions(id) on delete restrict,
  display_name text not null,
  role public.member_role not null default 'reporter',
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  reporter_id uuid references auth.users(id) on delete set null,
  reference_code text not null,
  record_type public.record_type not null default 'issue',
  title text not null check (char_length(title) between 4 and 120),
  category text not null,
  location text not null,
  description text not null check (char_length(description) >= 12),
  priority public.record_priority not null default 'medium',
  status public.record_status not null default 'submitted',
  is_anonymous boolean not null default false,
  assigned_to text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (institution_id, reference_code)
);

create table public.report_updates (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  report_id uuid not null references public.reports(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  old_status public.record_status,
  new_status public.record_status,
  note text,
  created_at timestamptz not null default now()
);

create index reports_institution_created_idx on public.reports(institution_id, created_at desc);
create index reports_institution_status_idx on public.reports(institution_id, status);
create index report_updates_institution_idx on public.report_updates(institution_id, created_at desc);

create or replace function public.current_institution_id()
returns uuid language sql stable security definer set search_path = public
as $$ select institution_id from public.profiles where id = auth.uid() $$;

create or replace function public.current_member_role()
returns public.member_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

alter table public.institutions enable row level security;
alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.report_updates enable row level security;

create policy "members can view their institution" on public.institutions
for select to authenticated using (id = public.current_institution_id());

create policy "members can view profiles in their institution" on public.profiles
for select to authenticated using (institution_id = public.current_institution_id());

create policy "members can view reports in their institution" on public.reports
for select to authenticated using (institution_id = public.current_institution_id());

create policy "reporters can submit within their institution" on public.reports
for insert to authenticated with check (
  institution_id = public.current_institution_id()
  and (reporter_id is null or reporter_id = auth.uid())
);

create policy "staff can update reports in their institution" on public.reports
for update to authenticated using (
  institution_id = public.current_institution_id()
  and public.current_member_role() in ('staff', 'admin')
) with check (institution_id = public.current_institution_id());

create policy "members can read institution report updates" on public.report_updates
for select to authenticated using (institution_id = public.current_institution_id());

create policy "staff can add report updates in their institution" on public.report_updates
for insert to authenticated with check (
  institution_id = public.current_institution_id()
  and actor_id = auth.uid()
  and public.current_member_role() in ('staff', 'admin')
);
