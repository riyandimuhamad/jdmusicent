# Serah terima pekerjaan

Untuk agent (dan developer) yang melanjutkan proyek ini di komputer lokal.
Baca file ini sampai habis sebelum mengubah apa pun. Setelah itu baca `docs/AUDIT.md`
(daftar masalah dan statusnya) dan `README.md` (cara menjalankan dan deploy).

Terakhir diperbarui: 14 Desember 2026.

---

## 1. Cara kerja dengan pemilik proyek

- **Bahasa:** balas pemilik dalam Bahasa Indonesia. Teks UI juga Bahasa Indonesia.
  Komentar kode boleh Bahasa Inggris.
- **Branch kerja:** `main` (sebelumnya `claude/clever-dirac-8olqro`, sudah digabung ke `main`).
- **Setiap perubahan di-commit dan di-push** ke `main`. Ini permintaan tetap pemilik:
  "perubahan apapun itu push github jadi nanti tinggal tarik lalu running di local".
- Jangan commit `.env` atau `.env.local`.
- **Budaya:** semua tema undangan mengambil budaya daerah atau negara tertentu.
  - Jangan mengklaim atau mencampur budaya sembarangan.
  - Setiap motif harus sesuai asal daerahnya; sumbernya dicatat di `TEMA-UNDANGAN.md`.
  - Motif yang punya larangan adat tidak dipakai untuk pernikahan. Contoh: tile `parang`
    ada di `motifs.js` tapi sengaja tidak dipakai, dan alasannya ditulis di komentarnya.

## 2. Riwayat pekerjaan (urut commit)

| Commit | Isi |
|---|---|
| `9260409` | Desain ulang situs publik (landing, pricelist, booking, katalog undangan) dan sistem desain per tema, awalnya 40 tema |
| `9802ab3` | Tambah 50 tema, total 90 |
| `9d0b339` | Perbaikan UX, koreksi atribusi budaya, dan 25 tema tambahan, total **115 tema** (Lokal 51, Nasional 30, Internasional 34) |
| `e236e9c` | `AUDIT.md`: audit teknis menyeluruh. Isinya: 5 kritis, 6 tinggi, 9 sedang, 6 rendah |
| `0d6aaa3` | **Perbaikan keamanan** K1–K5, T1, T2 (detail di bagian 4) |
| (cabang `claude/clever-dirac-8olqro`) | **Sistem paket undangan** dari `RENCANA-PAKET.md`: paket terpisah dari tema, batas di server, masa aktif 3/6/9 bulan, kisah, video, siaran langsung, sesi tamu, ekspor Excel, sampul Luxury baru, lagu demo orisinal |

### Rincian commit `9d0b339`

**UX**
- Booking: memvalidasi `?package` dan `?themeId` dari URL.
- Undangan: memvalidasi tanggal acara.
- Katalog: filter tersimpan di URL; tombol Escape menutup menu dan pratinjau.
- `generateMetadata` untuk halaman demo; halaman `not-found`.
- Copy ke clipboard punya fallback kalau gagal.

**Budaya**
- Atribusi budaya dikoreksi.
- 11 emblem dan 7 tile motif baru di `motifs.js`.
- Kontras warna sudah diperiksa di semua tema.

## 3. Peta kode

```
docs/                  semua dokumen proyek (README, AGENTS.md, CLAUDE.md tetap di akar)
  HANDOFF.md           file ini
  AUDIT.md             audit teknis dan status perbaikannya
  RENCANA-PAKET.md     keputusan sistem paket undangan
  TEMA-UNDANGAN.md     daftar 115 tema dan sumber budayanya
  PRD.md               kebutuhan produk awal
src/
  app/
    page.js, pricelist/, booking/          situs publik (live band)
    undangan/                              katalog tema dan pemesanan undangan
    undangan/[clientSlug]/                 redirect permanen ke /invite-wedding/[clientSlug]
    demo/[themeId]/                        pratinjau tiap tema dengan data contoh (?paket=)
    invite-wedding/[clientSlug]/           undangan klien (rute utama yang dibagikan)
    client-portal/[clientSlug]/            portal pasangan (PIN)
    privasi/                               kebijakan privasi
    admin/                                 panel admin (dashboard, pesanan, klien, tamu, broadcast, harga, admin)
    api/                                   SEMUA akses data (lihat bagian 4)
  components/
    site/        Navbar, Footer, ui.js, form.js     kerangka dan komponen dasar situs publik
               RevealObserver.js                  animasi muncul saat scroll ([data-reveal], CSS di globals.css)
    landing/     bagian-bagian halaman depan
    live-music/  PackageCard, DetailsModal          kartu dan detail paket live band
    invitations/ InvitationTheme.js (template undangan), InvitationCover.js (sampul per paket),
                 motifs.js (emblem dan tile SVG), ThemeThumbnail.js, invitation-data.js,
                 PackagePicker.js, ThemePicker.js (pemilih di form pesanan)
    admin/       AdminSidebar, AdminContentWrapper, AuthContext (sesi admin), SidebarContext
  data/
    themes.json                 katalog 115 tema
    theme-designs.js            cara tiap tema tampil: palet, font, motif, pola, teks per agama
    invitation-packages.js      paket undangan Premium/Eksklusif/Luxury (SUMBER TUNGGAL)
    live-music-packages.json    paket live band
  lib/
    api.js             klien fetch untuk browser, SATU-SATUNYA jalan browser ke data
    auth-token.js      tanda tangan dan verifikasi JWT (jose), nama dan opsi cookie
    pricing/
      invitation.js    harga paket undangan (+ override admin, harga bundling)
      live-music.js    harga paket live band (+ override admin), usePublicSettings
    site.js, utils.js
  server/              HANYA dipakai di server (import "server-only")
    db.js              backend Supabase (service role) atau database memori untuk dev
    http.js            handler(): cek Origin, no-store, pemetaan error; HttpError; readJson
    guards.js          requireAdmin({superadmin}), requirePortal, hasPortalSession, limitOrThrow
    validate.js        str, isoDate, httpUrl, imageSrc, slugify, daftar status dan peran
    clients.js         pembersih input, applyPackageLimits, masa aktif, publicInvitation (tanpa PIN)
    moderation.js      filter kata kasar dan spam ucapan
    password.js        hash scrypt dan verifikasi (password teks lama di-upgrade saat login)
    rate-limit.js      rate limit di memori
  proxy.js             (pengganti middleware.js di Next 16) melindungi /admin
public/audio/          lagu demo orisinal
supabase/migrations/   skema, kunci RLS, dan migrasi paket
scripts/
  security-smoke.sh    uji keamanan otomatis
  music/               generator lagu demo
tests/                 tes Playwright (booking, paket)
```

## 4. Arsitektur keamanan (jangan dilanggar)

1. **Browser tidak pernah menyentuh Supabase.**
   - Jangan menambah `NEXT_PUBLIC_SUPABASE_*` atau `createClient` di kode browser.
   - Data baru = route baru di `src/app/api/...` dan fungsi baru di `src/lib/api.js`.
2. **Setiap route API dibungkus `handler()`** dari `server/http.js`.
   - Permintaan tulis (non-GET) dari Origin lain otomatis ditolak 403.
3. **Route admin** memanggil `await requireAdmin(request)`.
   - Untuk harga dan manajemen admin: `requireAdmin(request, { superadmin: true })`.
   - Peran dibaca ulang dari database di setiap permintaan.
4. **Route portal** memanggil `await requirePortal(request, slug)`.
   - Cookie portal hanya berlaku untuk satu slug.
5. **Input selalu lewat pembersih** di `validate.js` atau `clients.js`:
   - URL hanya http/https.
   - Data URL gambar hanya dari admin.
   - Status dan peran dari daftar tetap.
6. **PIN klien tidak pernah keluar** kecuali ke admin.
   - Undangan publik memakai `publicInvitation()`.
   - Portal memakai `portalClient()`.
7. **Pesanan dari publik:**
   - Masuk dengan status `Nonaktif`.
   - Slug dan PIN dibuat server.
   - Status atau PIN kiriman browser diabaikan.
8. **Rate limit:** login 20/15 mnt per IP dan 8/15 mnt per akun; PIN 5/15 mnt per IP+slug;
   ucapan 3/10 mnt per IP+slug; booking 5/10 mnt per IP; unggahan 60/jam per slug.
9. **Unggahan:** maks 2 MB, tipe dicek dari byte awal file (JPG/PNG/WebP), nama dibuat server.
10. **Cookie:** `jd_admin` (12 jam) dan `jd_portal` (7 hari), keduanya httpOnly, SameSite Lax,
    dan Secure di production.

### Database memori untuk dev
- Tanpa `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, `npm run dev` memakai database di memori.
  - Datanya hilang setiap server mati.
  - Login: `admin` / `admin-lokal-123`.
- Foto unggahan di mode ini disajikan dari `/api/dev-files/...`, yang mati di production.
- Di production tanpa konfigurasi itu, API menjawab 503.

### Tabel Supabase yang dipakai (`server/db.js`)
- `settings`: baris `id = 1`, kolom `liveMusic` dan `invitations` (jsonb).
- `clients`: `id` = slug, `status`, `pin`, `themeId`, data mempelai, dan jsonb `akad` / `resepsi` / `gift` / `assets`.
- `guests`: ucapan/RSVP, `client_id`, `name`, `status` (`hadir`/`tidak`), `message`.
- `bookings`: pesanan live band, `status`.
- `admins`: `username`, `name`, `password` (hash scrypt), `role`.
- Bucket storage: `galleries`.

Skema lengkapnya **belum ada di repo** (AUDIT T5). Database asli tidak bisa diakses
dari sesi sebelumnya, jadi struktur di atas disimpulkan dari kode. Kalau punya akses,
dump skemanya ke `supabase/migrations/`.

## 5. Catatan Next.js 16 (berbeda dari kebiasaan lama)

- `middleware.js` sekarang bernama **`proxy.js`** (export `proxy`).
- `params` di route dan page adalah **Promise**: `const { slug } = await ctx.params`.
- File `route.js` hanya boleh mengekspor method HTTP dan config. Helper ditaruh di `src/server/`.
- Dokumentasi resmi versi terpasang ada di `node_modules/next/dist/docs/` (lihat `AGENTS.md`).
- `next build` bentrok dengan `next dev` yang sedang jalan. Matikan dev dulu; kalau CSS aneh,
  hapus `.next`.

## 6. Menjalankan dan memeriksa

```bash
npm ci
```

```bash
npm run dev
```

Pemeriksaan sebelum push:

```bash
npx eslint src
```

```bash
npm run build
```

Uji keamanan. Jalankan pada server dev yang **baru dinyalakan**, tanpa `.env.local`,
karena rate limit tersimpan di memori:

```bash
bash scripts/security-smoke.sh http://localhost:3000
```

Status terakhir:
- Lint: 0 error, 1 warning (`<img>` di portal).
- Build: lulus.
- Uji keamanan: 36/36 lulus.
- Semua halaman admin dan portal sudah dicoba di browser tanpa error konsol.

## 7. Yang belum dikerjakan (urutan saran)

**Langkah pemilik di luar kode (belum dikonfirmasi sudah dilakukan)**
1. Jalankan `supabase/migrations/20261213000000_initial_schema.sql`, `supabase/migrations/20261214000000_lock_down.sql`, `supabase/migrations/20261215000000_invitation_packages.sql`, dan `supabase/migrations/20261216000000_music_bucket.sql` di Supabase.
2. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, dan `JWT_SECRET` (serta opsional `NEXT_PUBLIC_SITE_URL`) di hosting.
3. Ganti semua password admin dan PIN klien, karena nilai lamanya pernah terbuka.
4. Ganti konten contoh di `src/data/site-content.js` dengan data asli, lalu set `sample: false` per bagian.

**Sudah selesai pada tahap Fondasi, Operasional & Pertumbuhan terbaru**
- T5: skema tabel lengkap + storage bucket di `supabase/migrations/20261213000000_initial_schema.sql`.
- S2: tiga rute undangan disatukan ke `/invite-wedding/[clientSlug]` (redirect permanen untuk rute lama).
- S7: aset tak terpakai (`public/assets/themes`, SVG bawaan Next) dan `previewUrl` mati dihapus.
- S5: GitHub Actions CI (`.github/workflows/ci.yml`) untuk lint, build, `security-smoke.sh`, dan Playwright (`tests/booking.spec.js`).
- T3 + harga server: kalender ketersediaan tanggal live band + penolakan tanggal `Dikonfirmasi` (`409`) + hitung ulang `totalPrice` di server.
- T4: filter kata kasar & tautan spam judol di `src/server/moderation.js`.
- S3 & R6: render server + `generateMetadata` + gambar Open Graph WhatsApp per undangan + mode pratinjau admin saat status `Nonaktif`.
- S4 & T6: `sitemap.js`, `robots.js`, `opengraph-image.js`, JSON-LD `EntertainmentBusiness`, dan halaman Kebijakan Privasi (`/privasi`, UU PDP).

**Sisa pekerjaan berikutnya**
- ~~S1~~ selesai: admin dan portal klien memakai token desain baru (ivory, navy, brass); sidebar navy, login dua panel, portal berlatar ivory, keduanya `noindex`.
- ~~S6~~ selesai di kode: seluruh konten beranda (profil, angka hero, tim musisi, portofolio, testimoni) dan kontak resmi (email, WhatsApp, media sosial) kini bisa diubah langsung dari menu admin **Konten Situs** (`/admin/content`), lengkap dengan sakelar tampil/sembunyikan per bagian.
- ~~Persen DP & aturan bundling dinamis~~ selesai: teks DP di Beranda, Pricelist, Booking, dan Invoice mengikuti `% DP` di Pengaturan Admin; aturan potongan bundling & paket live band mana yang gratis undangan dapat diatur langsung di kartu **Promo & Paket Bundling** pada `/admin/settings`.
- ~~S8~~ selesai: thumbnail tema memuat font sendiri saat terlihat (hanya huruf yang tampil) dan ornamennya baru digambar saat mendekati layar; foto unggahan dikecilkan di browser (`src/lib/compress-image.js`, maks 2000px, WebP).
- ~~S9~~ selesai: admin mengunggah MP3/M4A (maks 12 MB, dicek dari isi berkas) ke bucket `music` lewat `/api/admin/music`, lalu memasangnya per klien. Klien hanya mengirim pilihan judul (`bgmRef`).
- ~~Rate limit Redis~~ selesai: `src/server/rate-limit.js` memakai Upstash REST bila `UPSTASH_REDIS_REST_URL`/`_TOKEN` diset, jatuh ke memori bila tidak.
- ~~R2 notifikasi admin~~ selesai: `src/server/notify.js` mengirim ringkasan booking/pesanan ke WhatsApp admin lewat Fonnte (dan webhook opsional) memakai `after()`, sehingga respons pengunjung tidak menunggu. Status dan tombol tes ada di Pengaturan (`/api/admin/notify`).
- Poles admin/portal: `alert/confirm/prompt` bawaan browser diganti toast dan dialog bertema (`src/components/ui/feedback.js`, dipasang lewat `<FeedbackHost />` di layout admin dan portal); kotak cari booking/klien kini benar-benar menyaring; semua input admin/portal punya label untuk pembaca layar.
- QR check-in tamu (ditunda atas keputusan pemilik; butuh tim JD di lokasi, hanya bila live band juga dipesan).
- ~~R1 pembayaran~~ selesai: tabel `payments`, invoice publik `/invoice/[id]?t=<token HMAC>`, DP (persen di Pengaturan, default 30%), catat pembayaran manual di detail booking, dan Midtrans Snap opsional (`src/server/payments.js`). Webhook `/api/payments/midtrans` memeriksa tanda tangan lalu menanyakan status asli ke Midtrans sebelum menandai lunas; nominal selalu dihitung server.
- ~~R3 analitik~~ selesai: tabel `events`, tanpa cookie dan tanpa layanan luar (`src/server/analytics.js`, `/api/track`, halaman admin **Analitik**). Menghormati DNT/GPC; pengunjung unik memakai hash harian IP+UA.
- ~~R4 error & backup~~ selesai: `instrumentation.js` (`onRequestError`), `/api/errors` untuk error browser, tabel `error_logs` dikelompokkan per sidik jari, WA ke admin untuk error baru (maks 6/jam), halaman **Log Error**. Backup harian lewat `.github/workflows/backup.yml` ke `/api/cron/backup` (bucket privat `backups`), halaman **Backup**, dan `scripts/restore-backup.mjs`.
- ~~R5 aksesibilitas~~ selesai: axe-core WCAG 2.1 AA bersih di semua halaman publik, invoice, admin, portal, dan 115 tema undangan; tautan "Lewati ke konten", cincin fokus global, Esc dan perangkap Tab di dialog. Dijaga oleh `tests/a11y.spec.js`.

## 8. Jebakan yang pernah terjadi

- **Halaman admin baru** wajib lewat `api.admin.*`; jangan memeriksa peran hanya di tampilan.
- **Membuat tema baru:**
  - Tambahkan entri di `themes.json` **dan** `theme-designs.js`.
  - Nama `motif`, `pattern`, `corner`, dan `frame` harus ada di `motifs.js`.
  - Kontras teks minimal WCAG AA.
  - Tulis sumber budayanya di `TEMA-UNDANGAN.md`.
- **Undangan di dalam iframe** (pratinjau katalog) menutup dengan `postMessage("jd-preview-close")`.
  Tautan keluar dari undangan memakai `target="_top"`.
- **Judul tab undangan klien** diset lewat `document.title`, karena metadata default menimpa
  `<title>` dari React.
