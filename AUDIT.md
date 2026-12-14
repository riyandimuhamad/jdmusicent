# Audit teknis JD Music Entertainment

Tanggal: 14 Desember 2026 · Cakupan: seluruh isi repo `jdmusicent` (branch `claude/clever-dirac-8olqro`).

Database Supabase-nya sendiri tidak bisa saya akses dari sini. Temuan tentang database disimpulkan dari cara kode memakainya dan ditandai **(perlu dicek di Supabase)**. Selain itu, semua temuan diambil dari kode, dan yang bertanda **terbukti** sudah saya uji langsung di server lokal.

## Ringkasan

Tampilan publik dan undangan digital sudah layak jual. **Sistem di belakangnya belum aman untuk dipakai dengan data klien sungguhan.** Ada lima masalah kritis:
- Halaman admin bisa dibuka tanpa password.
- Seluruh database bisa diakses dari browser.
- PIN portal klien ikut terkirim ke setiap tamu undangan.
- Kunci rahasia login punya nilai cadangan yang tertulis di kode.
- Versi Next.js yang dipakai punya celah keamanan yang sudah diumumkan.

Lima masalah ini harus dibereskan sebelum fitur baru apa pun.

| Tingkat | Jumlah | Artinya |
|---|---|---|
| Kritis | 5 | Bisa dibobol sekarang juga; data klien dan admin terbuka |
| Tinggi | 6 | Merusak operasional atau kepercayaan bila dibiarkan |
| Sedang | 9 | Kualitas, SEO, dan perawatan jangka panjang |
| Rendah | 6 | Pelengkap bisnis dan kenyamanan |

---

## Kritis

### K1. Login admin bisa dilewati tanpa password **(terbukti)**
`src/app/api/auth/login-cookie/route.js` membuat cookie admin yang sah untuk **siapa pun** yang memanggilnya. Endpoint ini tidak memeriksa username maupun password. Komentarnya bilang kredensial "sudah dicek di frontend", tapi frontend bisa dilewati.

Uji di server lokal:
```
GET  /admin/users                         → 307 ke /admin/login
POST /api/auth/login-cookie  (body kosong) → {"success":true} + cookie admin_token
GET  /admin/users  (dengan cookie itu)    → 200
```
**Perbaikan:** pindahkan login ke server (Route Handler atau Server Action) yang memeriksa password dengan hash, lalu baru menerbitkan cookie. Lebih baik lagi, pakai Supabase Auth.

### K2. Seluruh database bisa dibaca dan diubah dari browser **(perlu dicek di Supabase)**
Semua operasi berjalan di browser dengan *anon key* yang ikut terkirim ke setiap pengunjung (`src/lib/supabase.js`). Operasinya mencakup tambah, ubah, dan hapus admin; ubah harga; hapus booking; dan ubah data klien. Agar halaman admin bisa berfungsi seperti itu, aturan RLS di Supabase pasti mengizinkan *anon* melakukan semua hal tersebut, atau RLS-nya mati.

Akibatnya, siapa pun yang membuka DevTools bisa:
- Membaca tabel `admins`, **termasuk password yang disimpan apa adanya (plaintext)**. Login di `mockDb.login` mencocokkan kolom `password` secara langsung.
- Mengubah harga paket dan undangan (`settings`), atau menghapus semua booking.
- Membaca nama, nomor WhatsApp, alamat, dan data keluarga semua klien.

**Perbaikan:**
1. Aktifkan RLS di semua tabel dan cabut izin tulis dari *anon*.
2. Semua operasi admin dijalankan di server dengan *service role key*. Key ini tidak boleh dikirim ke browser.
3. Hash password memakai bcrypt atau argon2, atau migrasikan ke Supabase Auth.
4. Ganti semua password admin yang ada sekarang, karena anggap saja sudah bocor.

### K3. PIN portal klien bocor ke setiap tamu undangan
`mockDb.getClient` memakai `select('*')`. Halaman undangan publik `/undangan/[slug]` memanggil fungsi ini, sehingga **PIN portal klien ikut terkirim ke browser setiap tamu**. Portal klien juga mencocokkan PIN di browser (`client-portal/[clientSlug]/page.js` baris 96), jadi siapa pun yang membuka undangan bisa masuk portal dan mengubah data mempelai.

**Perbaikan:**
- Undangan publik hanya mengambil kolom yang dibutuhkan, lewat *view* atau server.
- Verifikasi PIN dilakukan di server, dengan batas percobaan.
- Gunakan PIN yang lebih panjang atau tautan sekali pakai.

### K4. Kunci rahasia login punya nilai cadangan di kode
`JWT_SECRET || 'fallback-secret-key-for-local-dev'` ada di `middleware.js` dan di route login. Kalau `JWT_SECRET` lupa diset di server produksi, siapa pun bisa membuat cookie admin sendiri.

**Perbaikan:** aplikasi harus menolak berjalan (*fail closed*) bila `JWT_SECRET` tidak diset di produksi.

### K5. Next.js 16.2.6 punya celah keamanan yang sudah diumumkan
`npm audit` melaporkan advisory **critical** untuk Next ≤ 16.4.4. Di antaranya *Middleware/Proxy bypass*, persis lapisan yang menjaga `/admin`, serta beberapa celah RCE dan SSRF. Selain itu ada advisory high untuk `nanoid` dan moderate untuk `baseline-browser-mapping`.

**Perbaikan:** naikkan ke Next 16.5.x dan jalankan `npm audit fix`. Ganti juga nama `middleware.js` menjadi `proxy.js` sesuai konvensi Next 16.

---

## Tinggi

### T1. Hak akses admin hanya dicek di tampilan
Peran `superadmin` hanya dipakai untuk menyembunyikan menu (`AdminSidebar`, `admin/users`, `admin/settings`). Selain itu, username `admin` otomatis dianggap superadmin. Server tidak pernah memeriksa peran. Setelah K1 dan K2 diperbaiki, peran harus diperiksa di server untuk setiap aksi.

### T2. Siapa pun bisa mengunggah atau menimpa file
`uploadFile` memakai `upsert: true` ke bucket publik `galleries` dari browser. Siapa pun bisa mengunggah file atau menimpa foto klien, dan tidak ada pemeriksaan tipe file di server.

**Perbaikan:** unggah lewat *signed upload URL* dari server, dengan kebijakan storage per klien.

### T3. Tidak ada cek bentrok jadwal
Form booking menerima tanggal apa pun dan tidak memeriksa apakah tanggal itu sudah dipesan. Untuk usaha live band, ini inti bisnisnya: dua klien bisa memesan tanggal yang sama.

**Perbaikan:** kalender ketersediaan dan status tanggal (tersedia, ditahan, terkonfirmasi) yang dicek di server.

### T4. Ucapan dan RSVP tanpa moderasi dan tanpa batas
Siapa pun bisa mengirim ucapan tanpa batas ke undangan mana pun. Admin juga tidak punya tombol untuk menyembunyikan atau menghapus ucapan (`admin/guests` hanya menampilkan). Satu skrip iseng bisa memenuhi buku tamu dengan spam atau kata-kata kasar di undangan klien.

**Perbaikan:**
- Batasi jumlah kiriman per IP atau perangkat.
- Tambahkan honeypot atau captcha ringan.
- Beri admin dan klien tombol sembunyikan atau hapus.

### T5. Proyek tidak bisa disiapkan ulang dari repo
Repo tidak berisi skema database, migrasi, aturan RLS, atau `.env.example`. README masih bawaan `create-next-app`. Kalau akun Supabase hilang atau developer berganti, struktur tabel harus ditebak dari kode.

**Perbaikan:**
- Folder `supabase/migrations` berisi skema dan RLS.
- `.env.example`.
- README yang menjelaskan cara menjalankan dan men-deploy.

### T6. Data pribadi tanpa kebijakan privasi
Undangan menyimpan nama tamu, ucapan, alamat acara, dan nomor rekening mempelai. Situs tidak punya kebijakan privasi, syarat layanan, maupun cara menghapus data. Ini berisiko terhadap UU PDP No. 27/2022, dan klien korporat biasanya menanyakannya.

---

## Sedang

| # | Temuan | Saran |
|---|---|---|
| S1 | Admin dan portal klien masih memakai desain lama (navy-emas gelap, `bg-navy-darker`, `text-gold`), berbeda total dari situs publik yang baru. | Samakan gaya dengan komponen di `src/components/site/`. |
| S2 | Ada tiga rute undangan untuk hal yang sama: `/undangan/[slug]`, `/invite-wedding/[slug]`, dan `/invite-wedding-[slug]` (yang terakhir folder bernama literal, bukan rute dinamis). | Pakai satu rute dan arahkan dua lainnya dengan redirect permanen. |
| S3 | Undangan klien di-render seluruhnya di browser (data diambil di `useEffect`). **Pratinjau tautan di WhatsApp hanya menampilkan judul umum**, tanpa nama mempelai atau foto. Padahal undangan hampir selalu dibagikan lewat WA. | Ambil data di server dan buat `generateMetadata` serta gambar Open Graph per klien. |
| S4 | SEO dasar belum ada: `sitemap.xml`, `robots.txt`, `metadataBase`, gambar OG, dan data terstruktur `LocalBusiness`. | Tambahkan file `sitemap.js`, `robots.js`, dan `opengraph-image`. |
| S5 | Tidak ada test dan CI. Masih ada 16 error lint lama (admin, portal, invite-wedding, `AuthContext`). `package-lock.json` tidak sinkron, sehingga `npm ci` gagal. | GitHub Actions untuk lint dan build, test Playwright untuk alur booking, serta perbaikan lockfile. |
| S6 | Konten contoh masih tampil sebagai fakta: testimoni, nama tim, "500+ acara", dan portofolio. | Ganti dengan data asli. Klaim yang tidak bisa dibuktikan merusak kepercayaan bila ketahuan. |
| S7 | Ada aset yang tidak terpakai: `public/assets/themes` (1,7 MB), lima SVG bawaan Next, dan paket `zustand`. `previewUrl` di `themes.json` menunjuk file yang tidak ada. | Hapus semuanya. |
| S8 | Katalog memuat font dari ±25 keluarga Google Fonts sekaligus. `themes.json` dan `theme-designs.js` ikut dibundel ke browser. Foto galeri memakai `<img>` biasa tanpa optimasi. | Muat font per tema saat terlihat, dan pakai `next/image` atau transformasi gambar Supabase. |
| S9 | Musik undangan hanya bisa dari file audio langsung; tautan YouTube atau Spotify hanya dicatat sebagai referensi, dan tim harus mengunggah manual. | Sediakan pustaka lagu berlisensi untuk dipilih klien. |

## Rendah

| # | Temuan |
|---|---|
| R1 | Tidak ada pembayaran DP, invoice, atau kontrak. Status booking diubah manual dan konfirmasi hanya lewat tautan `wa.me`. |
| R2 | Admin tidak menerima notifikasi otomatis (email atau WhatsApp API) saat ada booking baru. |
| R3 | Tidak ada analitik atau pelacakan konversi (kunjungan, lalu booking, lalu deal). |
| R4 | Tidak ada pemantauan error (misalnya Sentry) dan rencana backup database. |
| R5 | Aksesibilitas halaman admin dan portal belum diaudit. Halaman publik sudah diperbaiki. |
| R6 | Klien tidak bisa melihat pratinjau undangannya sendiri sebelum diaktifkan admin. |

---

## Yang sudah baik

- Situs publik konsisten, rapi, dan responsif sampai lebar 375px, tanpa error konsol.
- Ada 115 tema undangan yang dibangun dari data, bukan disalin per tema. Kontras dan atribusi budaya sudah diperiksa, dan `TEMA-UNDANGAN.md` mendokumentasikan asal tiap tema.
- Alur booking punya validasi yang jelas dan pesan WhatsApp yang terstruktur.
- `next build` lulus untuk 19 route.

## Urutan pengerjaan yang saya sarankan

1. **Keamanan (wajib sebelum dipakai klien sungguhan).**
   - Login dipindah ke server, password di-hash, RLS diaktifkan, dan operasi admin lewat server (K1, K2, K4, T1).
   - Data publik undangan dipisahkan dari PIN, dan PIN diverifikasi di server (K3).
   - Upgrade Next.js (K5) dan kebijakan storage (T2).
   - Ganti semua password admin.
2. **Fondasi.** Migrasi skema dan `.env.example` di repo, README, CI lint dan build, lockfile, serta pembersihan aset dan rute duplikat (T5, S2, S5, S7).
3. **Operasional.** Kalender ketersediaan (T3), moderasi ucapan (T4), dan admin serta portal klien dengan desain baru (S1).
4. **Pertumbuhan.** Pratinjau WhatsApp per undangan (S3), SEO (S4), konten asli (S6), kebijakan privasi (T6), notifikasi, pembayaran DP, dan analitik (R1–R3).
