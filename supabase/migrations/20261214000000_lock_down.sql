-- JD Music Entertainment: lock the database down.
--
-- Since this change the browser never talks to Supabase. Every read and write
-- goes through the app's /api routes, which use the service role key on the
-- server (the service role bypasses RLS). So the anon and authenticated roles
-- need no access at all.
--
-- Run once in the Supabase SQL editor (or with `supabase db push`).
-- Safe to run again.

begin;

-- 1. Row Level Security on, every old policy removed, no grants for the public roles.
do $$
declare
  t text;
  p record;
begin
  foreach t in array array['settings', 'clients', 'guests', 'bookings', 'admins'] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
      execute format('alter table public.%I force row level security', t);
      for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
        execute format('drop policy %I on public.%I', p.policyname, t);
      end loop;
      execute format('revoke all on table public.%I from anon, authenticated', t);
    end if;
  end loop;
end $$;

-- 2. Photo bucket: public read stays (the invitation shows the photos), but only
--    the server uploads. Limit size and type in the bucket as a second check.
update storage.buckets
set public = true,
    file_size_limit = 2097152,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'galleries';

do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and cmd <> 'SELECT'
      and (coalesce(qual, '') ilike '%galleries%' or coalesce(with_check, '') ilike '%galleries%')
  loop
    execute format('drop policy %I on storage.objects', p.policyname);
  end loop;
end $$;

commit;

-- After running this:
--  * Change every admin password and every client PIN: until now they were
--    readable by anyone holding the anon key, which ships inside the website.
--  * Admin passwords are re-hashed (scrypt) automatically on each admin's next login.
