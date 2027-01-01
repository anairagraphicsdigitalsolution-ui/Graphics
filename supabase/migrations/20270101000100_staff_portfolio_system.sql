-- Anaira Staff Portfolio System
create table if not exists public.staff_profiles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  full_name text not null,
  designation text not null default '',
  short_bio text not null default '',
  biography text not null default '',
  avatar_url text not null default '',
  cover_url text not null default '',
  skills text[] not null default '{}',
  experience text not null default '',
  location text not null default 'Kullu, Himachal Pradesh, India',
  email text not null default '',
  phone text not null default '',
  website_url text not null default '',
  linkedin_url text not null default '',
  instagram_url text not null default '',
  project_ids text[] not null default '{}',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint staff_profiles_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint staff_profiles_name_length check (char_length(full_name) between 1 and 120)
);

create index if not exists staff_profiles_public_sort_idx
  on public.staff_profiles (published, sort_order, full_name);
create index if not exists staff_profiles_project_ids_idx
  on public.staff_profiles using gin (project_ids);

alter table public.staff_profiles enable row level security;
drop policy if exists "Public can read published staff profiles" on public.staff_profiles;
create policy "Public can read published staff profiles"
  on public.staff_profiles for select to anon, authenticated
  using (published = true or public.is_anaira_admin());

drop policy if exists "Anaira admins manage staff profiles" on public.staff_profiles;
create policy "Anaira admins manage staff profiles"
  on public.staff_profiles for all to authenticated
  using (public.is_anaira_admin())
  with check (public.is_anaira_admin());

grant select on public.staff_profiles to anon, authenticated;
grant insert, update, delete on public.staff_profiles to authenticated;

create or replace function public.set_staff_profile_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists staff_profiles_set_updated_at on public.staff_profiles;
create trigger staff_profiles_set_updated_at
before update on public.staff_profiles
for each row execute function public.set_staff_profile_updated_at();

comment on table public.staff_profiles is
  'Public-facing Anaira staff profiles and curated links to existing company portfolio projects.';
