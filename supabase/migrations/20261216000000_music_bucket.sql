-- Bucket `music`: lagu latar undangan yang diunggah tim JD dari admin.
-- Dibaca publik (undangan memutarnya), ditulis hanya oleh server (service role).
-- Batas ukuran dan jenis di bucket menjadi pemeriksaan kedua setelah server.
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('music', 'music', true, 12582912, array['audio/mpeg', 'audio/mp4'])
on conflict (id) do update
set public = true,
    file_size_limit = 12582912,
    allowed_mime_types = array['audio/mpeg', 'audio/mp4'];

-- Tidak ada policy tulis untuk anon/authenticated: hanya service role yang mengunggah.
do $$
declare
  p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and cmd <> 'SELECT'
      and (coalesce(qual, '') ilike '%music%' or coalesce(with_check, '') ilike '%music%')
  loop
    execute format('drop policy %I on storage.objects', p.policyname);
  end loop;
end $$;

commit;
