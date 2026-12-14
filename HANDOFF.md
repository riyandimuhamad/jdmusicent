# Serah terima pekerjaan

Untuk agent (dan developer) yang melanjutkan proyek ini di komputer lokal.
Baca file ini sampai habis sebelum mengubah apa pun. Setelah itu baca `AUDIT.md`
(daftar masalah dan statusnya) dan `README.md` (cara menjalankan dan deploy).

Terakhir diperbarui: 14 Desember 2026.

---

## 1. Cara kerja dengan pemilik proyek

- **Bahasa:** balas pemilik dalam Bahasa Indonesia. Teks UI juga Bahasa Indonesia.
  Komentar kode boleh Bahasa Inggris.
- **Branch kerja:** `claude/clever-dirac-8olqro`.
  - PR terbuka: https://github.com/riyandimuhamad/jdmusicent/pull/1, ke `main`.
  - Setiap push ke branch ini otomatis memperbarui PR tersebut.
- **Setiap perubahan di-commit dan di-push** ke branch itu. Ini permintaan tetap pemilik:
  "perubahan apapun itu push github jadi nanti tinggal tarik lalu running di local".
- Jangan commit `.env` atau `.env.local`.
- Jangan buat PR baru kecuali diminta.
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
src/
  app/
    page.js, pricelist/, booking/          situs publik (live band)
    undangan/                              katalog tema, pemesanan undangan, undangan klien
    demo/[themeId]/                        pratinjau tiap tema dengan data contoh
    invite-wedding/[clientSlug]/           undangan klien (rute utama yang dibagikan)
    invite-wedding-[clientSlug]/           folder bernama literal (bukan rute dinamis); rute duplikat, lihat AUDIT S2
    undangan/[clientSlug]/                 rute duplikat lain untuk undangan klien
    client-portal/[clientSlug]/            portal pasangan (PIN)
    admin/                                 panel admin (dashboard, pesanan, klien, tamu, broadcast, harga, admin)
    api/                                   SEMUA akses data (lihat bagian 4)
  components/
    site/        ui.js, form.js, ThemePicker.js   komponen dasar situs publik (desain baru)
    landing/     bagian-bagian halaman depan
    invitations/ InvitationTheme.js (template undangan), motifs.js (63 emblem, 47 tile SVG),
                 InvitationCover.js, ThemeThumbnail.js
    admin/       sidebar dan wrapper admin (masih desain lama, AUDIT S1)
  data/
    themes.json        katalog 115 tema (nama, kategori, harga, warna)
    theme-designs.js   cara tiap tema tampil: palet, font, motif, pola, sudut, bingkai, teks per agama
    packages.json      paket live band
  lib/
    api.js             klien fetch untuk browser, SATU-SATUNYA jalan browser ke data
    AuthContext.js     sesi admin (tanya /api/auth/me; tidak pakai localStorage)
    auth-token.js      tanda tangan dan verifikasi JWT (jose), nama dan opsi cookie
  server/              HANYA dipakai di server (import "server-only")
    db.js              backend Supabase (service role) atau database memori untuk dev
    http.js            handler(): cek Origin, no-store, pemetaan error; HttpError; readJson
    guards.js          requireAdmin({superadmin}), requirePortal, hasPortalSession, limitOrThrow
    validate.js        str, isoDate, httpUrl, imageSrc, slugify, daftar status dan peran
    clients.js         cleanClientFields, mergeClient, publicInvitation (tanpa PIN), portalClient
    password.js        hash scrypt dan verifikasi (password teks lama di-upgrade saat login)
    rate-limit.js      rate limit di memori
  proxy.js             (pengganti middleware.js di Next 16) melindungi /admin
supabase/migrations/   SQL kunci database (RLS)
scripts/security-smoke.sh   36 uji keamanan otomatis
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
1. Jalankan `supabase/migrations/20261214000000_lock_down.sql` di Supabase.
2. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, dan `JWT_SECRET` di hosting.
3. Ganti semua password admin dan PIN klien, karena nilai lamanya pernah terbuka.

**Fondasi**
- T5: skema tabel lengkap di migrasi.
- S5: CI (GitHub Actions untuk lint, build, dan `security-smoke.sh`) serta test Playwright alur booking.
- S2: satukan tiga rute undangan; pertahankan `/invite-wedding/[slug]` dan redirect yang lain.
- S7: hapus aset tak terpakai, yaitu `public/assets/themes` dan `previewUrl` yang menunjuk file tak ada.

**Operasional**
- T3: kalender ketersediaan tanggal live band, dicek di server.
- T4: filter kata kasar untuk ucapan. Batas kiriman dan tombol hapus admin sudah ada.
- S1: admin dan portal pindah ke desain baru (`components/site/ui.js`).
- Pindahkan rate limit ke Redis/Upstash bila di-host serverless dengan banyak instance.
- `totalPrice` booking masih dari browser; hitung ulang di server bila dipakai untuk tagihan.

**Pertumbuhan**
- S3: pratinjau WhatsApp per undangan (data di server + `generateMetadata` + gambar OG).
- S4: SEO (sitemap, robots, OG).
- S6: ganti konten contoh (testimoni, tim, angka "500+") dengan data asli.
- T6: kebijakan privasi (UU PDP).
- R1–R6 di `AUDIT.md`.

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
