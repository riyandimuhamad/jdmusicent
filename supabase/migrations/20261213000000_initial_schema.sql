-- JD Music Entertainment: full database schema and storage setup.
--
-- Safe to run on both a brand-new Supabase project and an existing database:
-- uses `create table if not exists`, `add column if not exists`, and idempotent
-- RLS + storage bucket rules.
--
-- Note: camelCase columns are double-quoted so PostgREST (@supabase/supabase-js)
-- matches keys like "liveMusic", "themeId", "packageId", and "totalPrice".

begin;

create extension if not exists pgcrypto;

-- 1. Settings (single row id = 1, stores price overrides for live band & invitations)
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  "liveMusic" jsonb not null default '{}'::jsonb,
  invitations jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.settings add column if not exists "liveMusic" jsonb not null default '{}'::jsonb;
alter table public.settings add column if not exists invitations jsonb not null default '{}'::jsonb;
alter table public.settings add column if not exists updated_at timestamptz not null default now();

insert into public.settings (id, "liveMusic", invitations)
values (1, '{}'::jsonb, '{}'::jsonb)
on conflict (id) do nothing;

-- 2. Clients (digital wedding invitations & couple portal)
create table if not exists public.clients (
  id text primary key,
  status text not null default 'Nonaktif' check (status in ('Aktif', 'Nonaktif', 'Diarsipkan')),
  pin text not null,
  "themeId" text not null,
  religion text,
  groom text not null,
  bride text not null,
  "groomNick" text,
  "brideNick" text,
  "groomOrder" text,
  "brideOrder" text,
  short text,
  "parentsGroom" text,
  "parentsBride" text,
  "dateStr" text,
  "eventDateISO" text,
  quote jsonb,
  akad jsonb not null default '{}'::jsonb,
  resepsi jsonb not null default '{}'::jsonb,
  gift jsonb not null default '{}'::jsonb,
  gifts jsonb not null default '[]'::jsonb,
  assets jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.clients add column if not exists status text not null default 'Nonaktif';
alter table public.clients add column if not exists pin text;
alter table public.clients add column if not exists "themeId" text;
alter table public.clients add column if not exists religion text;
alter table public.clients add column if not exists groom text;
alter table public.clients add column if not exists bride text;
alter table public.clients add column if not exists "groomNick" text;
alter table public.clients add column if not exists "brideNick" text;
alter table public.clients add column if not exists "groomOrder" text;
alter table public.clients add column if not exists "brideOrder" text;
alter table public.clients add column if not exists short text;
alter table public.clients add column if not exists "parentsGroom" text;
alter table public.clients add column if not exists "parentsBride" text;
alter table public.clients add column if not exists "dateStr" text;
alter table public.clients add column if not exists "eventDateISO" text;
alter table public.clients add column if not exists quote jsonb;
alter table public.clients add column if not exists akad jsonb not null default '{}'::jsonb;
alter table public.clients add column if not exists resepsi jsonb not null default '{}'::jsonb;
alter table public.clients add column if not exists gift jsonb not null default '{}'::jsonb;
alter table public.clients add column if not exists gifts jsonb not null default '[]'::jsonb;
alter table public.clients add column if not exists assets jsonb not null default '{}'::jsonb;
alter table public.clients add column if not exists created_at timestamptz not null default now();

create index if not exists clients_created_at_idx on public.clients (created_at desc);
create index if not exists clients_status_idx on public.clients (status);

-- 3. Guests (RSVP & wedding wishes per client invitation)
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  client_id text not null references public.clients(id) on delete cascade,
  name text not null,
  status text not null check (status in ('hadir', 'tidak')),
  message text not null default '',
  created_at timestamptz not null default now()
);

alter table public.guests add column if not exists client_id text;
alter table public.guests add column if not exists name text;
alter table public.guests add column if not exists status text;
alter table public.guests add column if not exists message text not null default '';
alter table public.guests add column if not exists created_at timestamptz not null default now();

create index if not exists guests_client_id_created_at_idx on public.guests (client_id, created_at desc);

-- 4. Bookings (live music band inquiries & reservations)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp text not null,
  date text not null,
  venue text not null,
  "packageId" text not null,
  "packageName" text,
  "themeId" text,
  "themeName" text,
  "totalPrice" bigint not null default 0,
  notes text not null default '',
  status text not null default 'Menunggu Konfirmasi' check (status in ('Menunggu Konfirmasi', 'Dikonfirmasi', 'Ditolak')),
  created_at timestamptz not null default now()
);

alter table public.bookings add column if not exists name text;
alter table public.bookings add column if not exists whatsapp text;
alter table public.bookings add column if not exists date text;
alter table public.bookings add column if not exists venue text;
alter table public.bookings add column if not exists "packageId" text;
alter table public.bookings add column if not exists "packageName" text;
alter table public.bookings add column if not exists "themeId" text;
alter table public.bookings add column if not exists "themeName" text;
alter table public.bookings add column if not exists "totalPrice" bigint not null default 0;
alter table public.bookings add column if not exists notes text not null default '';
alter table public.bookings add column if not exists status text not null default 'Menunggu Konfirmasi';
alter table public.bookings add column if not exists created_at timestamptz not null default now();

create index if not exists bookings_created_at_idx on public.bookings (created_at desc);
create index if not exists bookings_date_status_idx on public.bookings (date, status);

-- 5. Admins (scrypt password hashes, role checked server-side on every request)
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password text not null,
  name text not null,
  role text not null default 'admin' check (role in ('admin', 'superadmin')),
  created_at timestamptz not null default now()
);

alter table public.admins add column if not exists username text;
alter table public.admins add column if not exists password text;
alter table public.admins add column if not exists name text;
alter table public.admins add column if not exists role text not null default 'admin';
alter table public.admins add column if not exists created_at timestamptz not null default now();

-- 6. Lock down Row Level Security: only service_role on the server accesses tables.
do $$
declare
  t text;
begin
  foreach t in array array['settings', 'clients', 'guests', 'bookings', 'admins'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
  end loop;
end $$;

-- 7. Storage bucket `galleries`: public read for invitation photos, server-only writes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('galleries', 'galleries', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = true,
    file_size_limit = 2097152,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'galleries_public_read'
  ) then
    create policy galleries_public_read
      on storage.objects
      for select
      using (bucket_id = 'galleries');
  end if;
end $$;

commit;
