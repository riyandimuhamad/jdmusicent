/**
 * Invitation packages: the single source of truth for what each package includes.
 *
 * A theme is only the design (any of the 115 themes fits any package). The package
 * decides the features, the limits the server enforces and the service level.
 * Used by the catalogue, the order forms, the invitation renderer and the API.
 */

export const PACKAGE_IDS = ["premium", "eksklusif", "luxury"];
export const DEFAULT_PACKAGE = "premium";

export const INVITATION_PACKAGES = [
  {
    id: "premium",
    name: "Premium",
    tagline: "Semua yang wajib ada di undangan.",
    cover: "card",
    coverLabel: "Sampul kartu",
    listPrice: 150000,
    price: 115000,
    activeMonths: 3,
    limits: { photos: 4, accounts: 1, storyItems: 0 },
    features: {
      qris: false,
      giftAddress: false,
      musicRequest: false,
      story: false,
      video: false,
      livestream: false,
      sessions: false,
      guestExport: false,
    },
    service: { revisions: "1× revisi", dataEntry: "Diisi sendiri lewat portal", turnaround: "Jadi 2×24 jam" },
  },
  {
    id: "eksklusif",
    name: "Eksklusif",
    tagline: "Lebih personal: kisah, video, dan sesi tamu.",
    cover: "gate",
    coverLabel: "Sampul gerbang terbuka",
    listPrice: 200000,
    price: 140000,
    activeMonths: 6,
    popular: true,
    limits: { photos: 10, accounts: 2, storyItems: 5 },
    features: {
      qris: true,
      giftAddress: false,
      musicRequest: true,
      story: true,
      video: true,
      livestream: true,
      sessions: true,
      guestExport: true,
    },
    service: { revisions: "3× revisi", dataEntry: "Diisi sendiri lewat portal", turnaround: "Jadi 1×24 jam" },
  },
  {
    id: "luxury",
    name: "Luxury",
    tagline: "Dikerjakan tim JD dari awal sampai siap dibagikan.",
    cover: "envelope",
    coverLabel: "Sampul amplop bersegel",
    listPrice: 299000,
    price: 229000,
    activeMonths: 9,
    limits: { photos: 15, accounts: 3, storyItems: 8 },
    features: {
      qris: true,
      giftAddress: true,
      musicRequest: true,
      story: true,
      video: true,
      livestream: true,
      sessions: true,
      guestExport: true,
    },
    service: { revisions: "Revisi sepuasnya sampai H-3", dataEntry: "Diisi tim JD", turnaround: "Dikerjakan prioritas" },
  },
];

export function getPackage(id) {
  return INVITATION_PACKAGES.find((p) => p.id === id) || INVITATION_PACKAGES[0];
}

export const isPackageId = (id) => PACKAGE_IDS.includes(id);

/** Rows of the comparison table shown to buyers. Only features that actually work are listed. */
export const COMPARISON = [
  { label: "Nama tamu personal, RSVP & buku ucapan", get: () => true },
  { label: "Peta lokasi, hitung mundur, simpan ke kalender", get: () => true },
  { label: "Animasi sampul pembuka", get: (p) => p.coverLabel.replace("Sampul ", "") },
  { label: "Foto galeri", get: (p) => `${p.limits.photos} foto` },
  { label: "Rekening amplop digital", get: (p) => `${p.limits.accounts} rekening` },
  { label: "QRIS di amplop digital", get: (p) => p.features.qris },
  { label: "Alamat kirim kado", get: (p) => p.features.giftAddress },
  { label: "Lagu latar", get: (p) => (p.features.musicRequest ? "Request lagu apa saja" : "Pilih dari daftar lagu") },
  { label: "Kisah cinta (linimasa)", get: (p) => (p.features.story ? `Hingga ${p.limits.storyItems} momen` : false) },
  { label: "Video prewedding", get: (p) => p.features.video },
  { label: "Tamu dibagi sesi akad / resepsi", get: (p) => p.features.sessions },
  { label: "Tautan siaran langsung (bila ada)", get: (p) => p.features.livestream },
  { label: "Unduh daftar tamu & ucapan (Excel)", get: (p) => p.features.guestExport },
  { label: "Revisi", get: (p) => p.service.revisions.replace(" revisi", "") },
  { label: "Pengisian data", get: (p) => p.service.dataEntry },
  { label: "Waktu pengerjaan", get: (p) => p.service.turnaround },
  { label: "Masa aktif", get: (p) => `${p.activeMonths} bulan` },
];

/**
 * Songs Premium couples choose from. The team prepares the audio file;
 * Eksklusif and Luxury may request any song instead.
 */
export const SONG_LIST = [
  "Akad – Payung Teduh",
  "Menikahimu – Kahitna",
  "Teman Hidup – Tulus",
  "Janji Suci – Yovie & Nuno",
  "Cinta Sejati – Bunga Citra Lestari",
  "Bahasa Kalbu – Titi DJ",
  "Sempurna – Andra and The Backbone",
  "Kasih Putih – Glenn Fredly",
  "Perfect – Ed Sheeran",
  "A Thousand Years – Christina Perri",
  "Can't Help Falling in Love – Elvis Presley",
  "Beautiful in White – Shane Filan",
  "Marry You – Bruno Mars",
  "Make You Feel My Love – Adele",
  "Canon in D – Pachelbel (instrumental)",
  "River Flows in You – Yiruma (instrumental)",
];

/** Package each theme implied before packages were separated from themes. */
function legacyPackageOf(themeId, themes) {
  const style = themes?.find((t) => t.id === themeId)?.coverStyle;
  return style === "envelope" ? "luxury" : style === "arch" ? "eksklusif" : "premium";
}

/**
 * The package of a stored client. Clients created before packages existed have no
 * tier; they keep the package their theme implied, so nobody loses what they paid for.
 */
export function clientPackageId(client, themes) {
  if (isPackageId(client?.tier)) return client.tier;
  return legacyPackageOf(client?.themeId, themes);
}
