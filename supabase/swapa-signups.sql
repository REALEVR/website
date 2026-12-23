-- Swapa sign-up list, in the existing realevr-artworks Supabase project (free plan).
-- Paste into Supabase > SQL Editor and press Run once. Safe to run again.
-- Anyone can add a sign-up from the Swapa page; only the RealEVR admins (public.admins, set up for Art Works) can read them.

create table if not exists public.swapa_signups (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('member', 'garage')),
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (phone ~ '^(\+?256|0)7[0-9]{8}$'),
  email text check (email is null or char_length(email) between 3 and 120),
  town text not null check (char_length(town) between 1 and 80),
  details jsonb not null default '{}'::jsonb check (pg_column_size(details) <= 2000),
  consent boolean not null check (consent),
  source text check (char_length(source) <= 80),
  created_at timestamptz not null default now()
);
alter table public.swapa_signups enable row level security;

drop policy if exists "anyone signs up for swapa" on public.swapa_signups;
create policy "anyone signs up for swapa" on public.swapa_signups for insert to anon, authenticated with check (consent);

drop policy if exists "team reads swapa sign-ups" on public.swapa_signups;
create policy "team reads swapa sign-ups" on public.swapa_signups for select to authenticated using (public.is_admin());

drop policy if exists "team removes swapa sign-ups" on public.swapa_signups;
create policy "team removes swapa sign-ups" on public.swapa_signups for delete to authenticated using (public.is_admin());

grant insert on public.swapa_signups to anon, authenticated;
grant select, delete on public.swapa_signups to authenticated;
