# Rencana paket undangan (SELESAI)

> **Status: SELESAI, 15 Desember 2026.** Dieksekusi atas instruksi pemilik proyek.
> Keputusan akhir yang berbeda dari catatan diskusi di bawah:
>
> - **Masa aktif:** Premium 3 bulan, Eksklusif 6 bulan, Luxury 9 bulan, dihitung sejak
>   undangan pertama kali diaktifkan (`clients."activeUntil"`). Lewat masa aktif, API
>   publik membalas `410` dan halaman menampilkan "Masa aktif berakhir". Admin tetap
>   bisa melihat pratinjau dan memperpanjang dari Manajemen Klien.
> - **Arsip kenangan:** dicoret.
> - **Harga:** Premium Rp115rb (coret Rp150rb), Eksklusif Rp140rb (coret Rp200rb),
>   Luxury **Rp229rb (coret Rp299rb)**. Bisa diubah di admin, Pengaturan.
> - **QR check-in:** tidak dibuat (pengembangan nanti, butuh tim JD di lokasi).
> - **Alamat khusus:** tidak dibuat.
> - **Lagu demo:** diganti komposisi piano orisinal (`public/audio/demo-wedding.mp3`,
>   dibuat oleh `scripts/music/compose-demo.py`, bebas lisensi).
>
> Sumber kebenaran paket: `src/data/invitation-packages.js`. Batas paket ditegakkan di
> server (`applyPackageLimits` di `src/server/clients.js`) pada setiap simpan dan saat
> undangan dibaca publik. Migrasi: `supabase/migrations/20261215000000_invitation_packages.sql`.

## Latar belakang

Saat ini tingkat Premium, Eksklusif, dan Luxury hanya berbeda di **animasi sampul**:

| Tingkat | Sampul |
|---|---|
| Premium | kartu |
| Eksklusif | gerbang terbuka |
| Luxury | amplop bersegel |

Isi undangannya sama persis. Selain itu, tingkat ikut **terkunci pada tema**: tingkat
diturunkan dari `coverStyle` di `theme-designs.js`. Harga tiap tingkat diatur di
`src/lib/invitation-pricing.js` (sekarang `src/lib/pricing/invitation.js`). Akibatnya, pasangan yang suka tema tertentu tidak bisa
memilih paket lain.

## Keputusan yang sudah disepakati

### 1. Pisahkan tema dan paket
- **Tema** adalah pilihan desain dan budaya. Ke-115 tema bisa dipakai di paket mana pun.
- **Paket** adalah fitur, layanan, dan pengalaman. Animasi sampul ikut paket, bukan tema.
- Alur katalog: pilih desain dulu, lalu pilih paket.
- Tiap paket punya satu alasan jelas untuk naik kelas:
  - **Premium**: semua yang wajib ada di undangan.
  - **Eksklusif**: lebih personal.
  - **Luxury**: dikerjakan tim JD, dengan pengalaman terbaik.
- Fitur dasar **tidak boleh dipangkas** dari Premium: RSVP, ucapan, peta, hitung mundur,
  link nama tamu, dan amplop digital. Pembedanya ada di jumlah, keleluasaan, dan layanan.
- Batas tiap paket, misalnya jumlah foto, **dicek di server**, bukan hanya di tampilan.

### 2. Foto galeri: maksimal 15
| Premium | Eksklusif | Luxury |
|---|---|---|
| 4 | 8–10 | 15 |

### 3. Lagu latar
- Pakai lagu umum. Tidak ada rekaman khusus dari band JD.
- Pembeda antar paket:
  - Premium memilih dari daftar lagu yang disediakan.
  - Eksklusif dan Luxury boleh request lagu apa saja; tim yang memasang dan bisa mengatur detik mulai.
- Soal hak cipta lagu populer: pemilik sudah tahu risikonya dan menerimanya, karena praktik ini umum di pasar.
- **Musik demo yang sekarang harus dihapus dan diganti.**
  - Saat ini demo memakai `SoundHelix-Song-1.mp3` (lihat `src/components/invitations/invitation-data.js`).
  - Menurut pemilik, suaranya datar, kasar, bising, dan tidak enak.
  - Ganti dengan musik instrumental lembut yang cocok untuk pernikahan (piano, akustik, atau string),
    dari sumber bebas royalti yang lisensinya jelas.
  - Sebaiknya file disimpan sendiri di `public/` atau Supabase storage, bukan link ke situs pihak ketiga.
  - Catat sumber dan lisensinya.

### 4. Siaran langsung: kolom opsional
- Satu kolom link YouTube atau Zoom. Tombolnya hanya muncul kalau kolom itu diisi.
- Situasional; tersedia mulai paket Eksklusif.

### 5. QR check-in tamu: TIDAK masuk paket sekarang
- Konsepnya:
  - Tamu yang diberi link nama punya QR pribadi.
  - Penerima tamu memindai QR itu di venue.
  - Kehadiran tamu tercatat otomatis.
- Fitur ini butuh **tim di venue**. Mengirim tim JD ke venue tanpa pesanan band tidak menutup biaya operasional.
- Jadi ini **pengembangan lanjutan**, kemungkinan bekerja sama dengan vendor.
- Hanya ditawarkan kalau tim JD memang hadir di venue, misalnya klien juga memesan live band.
- **Jangan dibangun sekarang.**

### 6. Alamat undangan pilihan sendiri: DIBUANG
- Tidak dijadikan pembeda paket.
- Semua paket cukup mendapat link yang rapi dan pendek.

## Belum diputuskan (tanyakan ke pemilik sebelum eksekusi)

- **Masa aktif:** 3/6/12 bulan atau 3/6/9 bulan.
  - Pemilik merasa 12 bulan terlalu lama.
  - Sebagai pembanding, satu blog 2026 menyebut paket basic di pasar aktif 3–6 bulan dan paket premium 1–2 tahun.
- **Arsip kenangan:** opsional.
  - Maksudnya: setelah acara, RSVP disembunyikan.
  - Foto dan ucapan tetap bisa dibuka, dan ucapan bisa diunduh sebagai PDF.
  - Boleh dicoret.
- **Harga:**
  - Harga sekarang: Rp115–185 ribu setelah diskon, Rp150–265 ribu harga normal.
  - Satu blog 2026 menyebut paket basic di pasar Rp100–200 ribu dan paket standard Rp250–500 ribu.
    Angka ini klaim survei yang tidak dirinci.
  - Bandingkan dulu langsung dengan 3–4 pesaing.
  - Luxury kemungkinan bisa dinaikkan karena datanya diisi tim.
- **Isi lengkap tiap paket** (draf, disesuaikan dengan keputusan di atas):

| Fitur | Premium | Eksklusif | Luxury |
|---|---|---|---|
| RSVP, ucapan, peta, hitung mundur, link nama tamu | ✓ | ✓ | ✓ |
| Animasi sampul | kartu | gerbang | amplop bersegel |
| Bingkai foto mempelai | tunggal bawaan tema | bingkai ganda + 8 pilihan bentuk | bingkai mahkota ornamen + 12 bentuk |
| Foto galeri | 4 | 8–10 | 15 |
| Amplop digital | 1 rekening | 2 rekening + QRIS | 3 rekening + alamat kirim kado |
| Lagu | pilih dari daftar | request bebas | request bebas |
| Kisah cinta (timeline), video prewedding | – | ✓ | ✓ |
| Tamu dibagi sesi akad/resepsi | – | ✓ | ✓ |
| Ekspor daftar tamu (Excel) | – | ✓ | ✓ |
| Tautan siaran langsung (opsional) | – | ✓ | ✓ |
| Bahasa | Indonesia | + Inggris | + bahasa daerah tema |
| Revisi | 1× | 3× | sepuasnya sampai H-3 |
| Pengisian data | sendiri lewat portal | sendiri lewat portal | diisi tim JD |
| Waktu jadi | 2×24 jam | 1×24 jam | prioritas |
| Masa aktif | belum diputuskan | belum diputuskan | belum diputuskan |

## Ide yang ditunda

- **Paket gabungan dengan live band:** pemesan band mendapat harga khusus undangan atau gratis
  naik satu tingkat. Belum dibahas tuntas.
- **QR check-in:** hanya bila tim JD hadir di venue (lihat poin 5).

## Catatan teknis untuk saat eksekusi

- Buat satu tabel fitur per paket, misalnya `src/data/packages-invitation.js`. Jadikan tabel ini
  satu-satunya sumber kebenaran untuk tampilan katalog **dan** validasi di server.
- Klien punya kolom `tier`. Admin bisa mengubahnya; pemesanan publik mengirim pilihan paket.
- `cleanClientFields` membatasi jumlah foto sesuai tingkat klien.
- Katalog `/undangan`: filter tingkat diganti filter daerah atau kategori. Paket dipilih di
  halaman pemesanan.
- Animasi sampul diambil dari tingkat klien, bukan dari tema. Demo tema bisa menampilkan
  pilihan sampul.
- Setelah selesai, perbarui `TEMA-UNDANGAN.md` dan `HANDOFF.md`, lalu jalankan
  `scripts/security-smoke.sh`.

Sumber pembanding pasar: [romisaputra.com, Cara Memilih Jasa Undangan Digital Pernikahan Terpercaya di 2026](https://www.romisaputra.com/2026/05/cara-memilih-jasa-undangan-digital-pernikahan-terpercaya-di-2026.html)
