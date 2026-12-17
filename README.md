# JD Music Entertainment

Situs JD Music Entertainment: profil live band, katalog & pemesanan undangan digital
(115 tema), panel admin, dan portal klien untuk pasangan pengantin.

Dibangun dengan Next.js 16 (App Router), React 19, Tailwind CSS 4, dan Supabase.

## Menjalankan di komputer sendiri

Butuh Node.js 20.9 atau lebih baru.

```bash
npm ci
```

```bash
npm run dev
```

Buka http://localhost:3000.

Tanpa file `.env.local`, aplikasi memakai **database sementara di memori** (hilang
setiap server dimatikan). Cocok untuk mencoba tampilan dan alur:

| | |
|---|---|
| Login admin | http://localhost:3000/admin/login |
| Username | `admin` |
| Password | `admin-lokal-123` |

Akun ini hanya ada di mode memori dan tidak pernah aktif di production. Ganti lewat
`DEV_ADMIN_USERNAME` / `DEV_ADMIN_PASSWORD` bila perlu.

Untuk memakai data Supabase yang asli saat development, salin `.env.example` menjadi
`.env.local` lalu isi nilainya.

Portal klien (`/client-portal`) dibuka dengan PIN 6 digit milik tiap klien. PIN dibuat otomatis saat admin
menambah klien di **Manajemen Klien** dan hanya terlihat oleh admin.

### Admin pertama di Supabase

Dengan Supabase, akun `admin` / `admin-lokal-123` **tidak ada**. Buat admin pertama sekali saja:

1. Jalankan semua file di `supabase/migrations/` berurutan di **SQL Editor** (lihat bagian di bawah).
2. Buat hash kata sandi di komputer Anda (kata sandi tidak tampil saat diketik):

   ```bash
   node scripts/hash-password.mjs
   ```

3. Di **SQL Editor**, ganti `username`, nama, dan tempel hash dari langkah 2:

   ```sql
   insert into public.admins (username, name, role, password)
   values ('nama-admin', 'Nama Anda', 'superadmin', 'scrypt$...');
   ```

4. Masuk di `/admin/login`. Admin berikutnya bisa ditambah dari menu **Manajemen Admin** (khusus superadmin).

## Konfigurasi

Lihat `.env.example`.

| Variabel | Wajib | Keterangan |
|---|---|---|
| `SUPABASE_URL` | production | URL project Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | production | Kunci service role. **Hanya di server**, jangan pernah diberi awalan `NEXT_PUBLIC_` |
| `JWT_SECRET` | production | Minimal 32 karakter acak, untuk menandatangani sesi admin & portal |

Tanpa `JWT_SECRET` yang valid, server production menolak semua login.

## Arsitektur keamanan (ringkas)

- Browser **tidak** punya akses langsung ke database. Semua baca/tulis lewat
  route `/api/*`, yang memakai service role di server.
- Login admin: password di-hash (scrypt), sesi di cookie `httpOnly` 12 jam.
  Peran (`admin` / `superadmin`) dicek di server pada setiap permintaan.
- Portal klien: PIN 6 digit dicek di server, sesi di cookie `httpOnly` 7 hari.
  PIN tidak pernah dikirim ke tamu undangan maupun ke browser klien.
- Batas percobaan (rate limit) untuk login, PIN, ucapan tamu, pemesanan, dan unggahan.
- Unggahan foto: maks 2 MB, hanya JPG/PNG/WebP (dicek dari isi file, bukan nama).
- Permintaan tulis dari situs lain ditolak (cek `Origin`).

Rate limit (login, PIN, pesanan, ucapan, unggahan) memakai Upstash Redis bila
`UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN` diset, sehingga semua instance
server berbagi hitungan. Tanpa keduanya, atau saat Redis tidak menjawab, hitungan
disimpan di memori server (per instance) dan situs tetap berjalan.

## Pembaruan paket undangan (Desember 2026)

1. Di Supabase **SQL Editor**, jalankan
   `supabase/migrations/20261215000000_invitation_packages.sql`
   (kolom `tier`, `activeUntil`, `story`, `livestream` di `clients` dan
   `invitationPackage` di `bookings`).
2. Buka admin, **Pengaturan**, lalu periksa harga tiga paket undangan dan simpan.
   Harga lama yang tersimpan per tingkat tetap dipakai; Luxury yang masih Rp265rb perlu
   diubah ke harga baru bila diinginkan.
3. Klien lama tanpa paket otomatis mengikuti paket dari sampul temanya (amplop → Luxury,
   gerbang → Eksklusif, lainnya → Premium). Atur paket dan masa aktifnya di
   Manajemen Klien.

## Notifikasi WhatsApp ke admin

Setiap booking live music atau pesanan undangan baru bisa dikirim otomatis ke WhatsApp admin.

1. Daftar di [fonnte.com](https://fonnte.com), tambahkan perangkat (nomor WhatsApp pengirim),
   sambungkan dengan memindai QR, lalu salin tokennya.
2. Di hosting, set `FONNTE_TOKEN` dan `ADMIN_NOTIFY_WA` (nomor penerima format `62...`,
   boleh beberapa dipisah koma). Isi juga `NEXT_PUBLIC_SITE_URL` agar pesan memuat tautan ke panel admin.
3. Deploy ulang, buka admin, **Pengaturan**, lalu tekan **Kirim pesan tes**.

Opsional: `NOTIFY_WEBHOOK_URL` (dan `NOTIFY_WEBHOOK_SECRET` untuk tanda tangan HMAC di header
`X-JD-Signature`) meneruskan data pesanan ke n8n, Make, atau email. Pesan dikirim setelah
pengunjung menerima jawaban, jadi gerbang WhatsApp yang lambat atau mati tidak mengganggu pemesanan;
kegagalannya dicatat di log server.

## Pembayaran DP, analitik, log error, dan backup (Desember 2026)

1. Di Supabase **SQL Editor**, jalankan
   `supabase/migrations/20261217000000_payments_analytics_ops.sql`
   (tabel `payments`, `events`, `error_logs`, dan bucket privat `backups`).
2. **Pembayaran.** Buka admin, **Pengaturan**, lalu isi persen DP, tenggat, dan rekening bank.
   Di detail booking ada panel pembayaran: catat transfer/tunai, lalu **Kirim invoice** ke
   WhatsApp klien. Invoice (`/invoice/<id>?t=...`) bisa dicetak atau disimpan sebagai PDF.
   - Opsional, bayar online: set `MIDTRANS_SERVER_KEY` (dan `MIDTRANS_IS_PRODUCTION=true`
     untuk transaksi sungguhan), lalu di dashboard Midtrans isi *Payment Notification URL*
     dengan `https://<domain>/api/payments/midtrans`. Coba dulu dengan kunci sandbox.
3. **Analitik** (menu Analitik): kunjungan, pengunjung unik per hari, halaman, sumber,
   perangkat, booking, dan RSVP per undangan. Tanpa cookie dan tanpa layanan luar.
4. **Log Error** (superadmin): error server dan browser dikelompokkan otomatis. Error baru
   juga dikirim ke WhatsApp admin bila notifikasi WA sudah disetel.
5. **Backup otomatis harian** (02.17 WIB):
   - Di hosting, set `CRON_SECRET` (minimal 16 karakter acak) dan, bila mau, `BACKUP_KEEP`.
   - Di GitHub, **Settings → Secrets and variables → Actions**, tambahkan `SITE_URL`
     (mis. `https://jdmusicent.com`) dan `CRON_SECRET` (nilai yang sama).
   - Backup manual dan unduhan ada di menu **Backup** (superadmin).
   - Memulihkan: unduh file `.json.gz`, lalu jalankan
     `node scripts/restore-backup.mjs jd-backup-....json.gz` (pratinjau) dan tambahkan
     `--apply` untuk benar-benar menulis ke database (butuh `SUPABASE_URL` dan
     `SUPABASE_SERVICE_ROLE_KEY` di environment).

## Lagu latar dan konten halaman depan (Desember 2026)

1. Di Supabase **SQL Editor**, jalankan
   `supabase/migrations/20261216000000_music_bucket.sql` (bucket publik `music`,
   MP3/M4A maks 12 MB). Setelah itu admin bisa memasang lagu lewat tombol
   **Pasang lagu latar** di Manajemen Klien. Klien hanya memilih judul lagu; berkas
   audionya selalu dipasang admin, jadi pastikan lagunya berlisensi.
2. Testimoni, tim, angka, dan portofolio di halaman depan ada di
   `src/data/site-content.js`. Isinya masih contoh. Ganti dengan data asli, lalu ubah
   `sample: true` menjadi `false` di bagian itu. Selama masih contoh, mode
   pengembangan menampilkan label "Konten contoh" (tidak tampil di produksi).
3. Opsional: set `NEXT_PUBLIC_ADMIN_WA` untuk nomor WhatsApp yang dipakai portal klien.

## Deploy pertama kali setelah pembaruan keamanan

1. Di Supabase **SQL Editor**, jalankan
   `supabase/migrations/20261214000000_lock_down.sql`.
   Ini menyalakan RLS, menghapus policy lama, dan mencabut akses publik.
2. Di hosting (mis. Vercel), set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
   dan `JWT_SECRET`. Hapus `NEXT_PUBLIC_SUPABASE_ANON_KEY` karena tidak dipakai lagi.
3. Deploy.
4. **Ganti semua password admin dan PIN klien.** Sebelum pembaruan ini, keduanya
   bisa dibaca siapa saja lewat anon key yang ikut terkirim di situs.
   Password lama otomatis di-hash saat admin login pertama kali, tapi tetap harus
   diganti karena nilai lamanya sudah pernah terbuka.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | server development |
| `npm run build` | build production |
| `npm start` | menjalankan hasil build |
| `npm run lint` | ESLint |
| `npx playwright test` | tes end-to-end dan aksesibilitas (axe, WCAG 2.1 AA) |

## Dokumen lain

Semua dokumen ada di folder `docs/`:

- `docs/HANDOFF.md`: serah terima, peta kode, dan aturan kerja
- `docs/AUDIT.md`: hasil audit dan status perbaikannya
- `docs/RENCANA-PAKET.md`: keputusan sistem paket undangan
- `docs/TEMA-UNDANGAN.md`: daftar tema undangan dan sumber budayanya
- `docs/PRD.md`: kebutuhan produk
