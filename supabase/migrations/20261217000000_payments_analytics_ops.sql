-- JD Music Entertainment: pembayaran DP & invoice, analitik tanpa cookie,
-- log error, dan bucket backup privat.
-- Aman dijalankan ulang (if not exists / on conflict).

begin;

-- 1. Pengaturan pembayaran (persen DP, rekening tujuan transfer, catatan invoice).
alter table public.settings add column if not exists payment jsonb not null default '{}'::jsonb;

-- 2. Pembayaran per booking. Satu booking bisa punya beberapa (DP, pelunasan, dll).
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  "bookingId" uuid not null references public.bookings (id) on delete cascade,
  kind text not null default 'dp' check (kind in ('dp', 'pelunasan', 'lainnya')),
  amount bigint not null check (amount > 0),
  method text not null default 'transfer' check (method in ('transfer', 'tunai', 'midtrans')),
  status text not null default 'menunggu' check (status in ('menunggu', 'lunas', 'gagal', 'kedaluwarsa', 'batal')),
  "orderId" text unique,
  "paidAt" timestamptz,
  note text not null default '',
  "createdBy" text,
  "gatewayStatus" text,
  created_at timestamptz not null default now()
);
create index if not exists payments_booking_idx on public.payments ("bookingId", created_at desc);

-- 3. Analitik: satu baris per kunjungan/aksi. Tanpa IP, tanpa cookie; `visitor`
--    adalah hash harian yang berganti setiap hari sehingga tidak bisa dilacak lintas hari.
create table if not exists public.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null,
  path text not null default '/',
  ref text,
  device text,
  "clientId" text,
  visitor text
);
create index if not exists events_created_at_idx on public.events (created_at desc);
create index if not exists events_client_idx on public.events ("clientId", created_at desc) where "clientId" is not null;

-- 4. Log error, dikelompokkan per sidik jari (pesan + lokasi) agar tidak membanjir.
create table if not exists public.error_logs (
  id bigint generated always as identity primary key,
  fingerprint text not null unique,
  source text not null check (source in ('server', 'client')),
  message text not null,
  path text,
  stack text,
  digest text,
  count integer not null default 1,
  resolved boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
create index if not exists error_logs_last_seen_idx on public.error_logs (last_seen desc);

-- Menambah hitungan secara atomik; muncul lagi berarti dibuka lagi (resolved = false).
-- Mengembalikan true bila ini kemunculan pertama (atau pertama setelah ditandai selesai).
create or replace function public.log_error(
  p_fingerprint text, p_source text, p_message text, p_path text, p_stack text, p_digest text
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  prev_resolved boolean;
begin
  select resolved into prev_resolved from public.error_logs where fingerprint = p_fingerprint;
  insert into public.error_logs as e (fingerprint, source, message, path, stack, digest)
  values (p_fingerprint, p_source, left(p_message, 1000), left(p_path, 300), left(p_stack, 4000), left(p_digest, 100))
  on conflict (fingerprint) do update
    set count = e.count + 1,
        last_seen = now(),
        path = excluded.path,
        resolved = false;
  -- Belum pernah ada (null) atau sebelumnya sudah ditandai selesai (true).
  return prev_resolved is null or prev_resolved;
end $$;

revoke all on function public.log_error(text, text, text, text, text, text) from public, anon, authenticated;

-- 5. RLS: hanya service role (server) yang menyentuh tabel baru.
do $$
declare
  t text;
begin
  foreach t in array array['payments', 'events', 'error_logs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
  end loop;
end $$;

-- 6. Bucket backup PRIVAT: tidak ada policy baca publik; unduh lewat signed URL dari admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('backups', 'backups', false, 52428800, array['application/gzip', 'application/json'])
on conflict (id) do update
set public = false,
    file_size_limit = 52428800,
    allowed_mime_types = array['application/gzip', 'application/json'];

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (coalesce(qual, '') ilike '%backups%' or coalesce(with_check, '') ilike '%backups%')
  loop
    execute format('drop policy %I on storage.objects', p.policyname);
  end loop;
end $$;

commit;
