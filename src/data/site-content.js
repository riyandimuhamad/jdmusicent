/**
 * Isi halaman depan yang berasal dari pemilik usaha: angka, tim, portofolio, testimoni.
 *
 * PENTING: bagian bertanda `sample: true` masih CONTOH dari tahap desain, bukan
 * data asli JD Music. Ganti isinya dengan data sebenarnya (dengan izin orang yang
 * namanya dipakai), lalu ubah `sample` menjadi false. Saat `npm run dev`, bagian
 * contoh diberi label "Konten contoh" di pojoknya; label itu tidak pernah tampil
 * di situs produksi.
 */

export const ABOUT = {
  sample: true, // tahun berdiri dan cerita perlu dikonfirmasi pemilik
  founded: 2017,
  city: "Bandung",
};

export const FACTS = {
  sample: true, // "500+" belum dikonfirmasi pemilik
  items: [
    { value: `Sejak ${ABOUT.founded}`, label: `Berbasis di ${ABOUT.city}` },
    { value: "500+", label: "Acara dimainkan" },
    { value: "3–7", label: "Musisi per formasi" },
  ],
};

export const TEAM = {
  sample: true,
  members: [
    {
      name: "Julian Dewantara",
      role: "Founder, keyboard & music director",
      body: "Lulusan konservatori musik dengan lebih dari sepuluh tahun memimpin aransemen panggung. Ia yang menyusun setiap setlist JD Music.",
    },
    {
      name: "Giselle Amanda",
      role: "Vokalis utama",
      body: "Soprano dengan warna hangat. Paling sering dipercaya untuk ballad pop Indonesia dan jazz standar.",
    },
    {
      name: "Ronaldo Sirait",
      role: "Vokalis utama",
      body: "Bariton yang kuat dan bersih, nyaman membawakan slow rock, pop terkini, hingga lagu daerah.",
    },
    {
      name: "Fikri Pratama",
      role: "Saksofon & flute",
      body: "Mengisi melodi di sela vokal dan memimpin sesi instrumental saat tamu berdatangan.",
    },
    {
      name: "Rian Hidayat",
      role: "Gitar",
      body: "Dari petikan akustik yang lembut sampai solo elektrik untuk sesi dansa.",
    },
    {
      name: "Denny Wijaya",
      role: "Bass & sound engineer",
      body: "Menjaga ritme band sekaligus memastikan tata suara jernih di setiap sudut ruangan.",
    },
  ],
};

export const PORTFOLIO = {
  sample: true,
  items: [
    { type: "Pernikahan", place: "Ballroom hotel, Bandung", setup: "Grand Band, 7 musisi, tata cahaya panggung" },
    { type: "Gala korporat", place: "Malam penghargaan tahunan, Jakarta", setup: "Full Band dan sesi akustik" },
    { type: "Pernikahan", place: "Taman terbuka, Lembang", setup: "Acoustic, 4 musisi" },
    { type: "Konser intim", place: "Gedung pertunjukan, Bandung", setup: "Full Band dengan aransemen orkestral" },
    { type: "Jamuan makan malam", place: "Restoran privat, Bandung", setup: "Kuartet jazz" },
    { type: "Pernikahan adat", place: "Gedung pertemuan, Cimahi", setup: "Grand Band dengan medley lagu daerah" },
  ],
};

export const TESTIMONIALS = {
  sample: true,
  featured: {
    quote:
      "Dari konsultasi pertama sampai hari acara, koordinasinya lancar. Lagu permintaan kami diaransemen ulang dan terdengar sangat personal. Banyak tamu yang menanyakan nama band-nya.",
    name: "Anisa & Randy",
    meta: "Resepsi pernikahan, Bandung",
  },
  more: [
    {
      quote:
        "Sebagai EO, saya sangat selektif soal vendor musik. JD Music selalu tepat waktu, rider teknisnya masuk akal, dan personelnya kooperatif di lapangan.",
      name: "Budi Santoso",
      meta: "Wedding organizer",
    },
    {
      quote:
        "Kami ambil paket band sekaligus undangan digital. Mengisi datanya mudah, desainnya rapi, dan totalnya lebih hemat dibanding memesan terpisah.",
      name: "Siti & Adam",
      meta: "Pernikahan intimate, Bandung",
    },
  ],
};
