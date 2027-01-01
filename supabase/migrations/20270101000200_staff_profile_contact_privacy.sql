-- Staff email and phone are intentionally not exposed in the public profile table.
alter table public.staff_profiles drop column if exists email;
alter table public.staff_profiles drop column if exists phone;
