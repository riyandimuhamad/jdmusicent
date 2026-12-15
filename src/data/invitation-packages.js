/**
 * Invitation packages: the single source of truth for what each package includes.
 *
 * A theme is only the design (any of the 115 themes fits any package). The package
 * decides the features, the limits the server enforces and the service level.
 * Used by the catalogue, the order forms, the invitation renderer and the API.
 */

export const PACKAGE_IDS = ["premium", "eksklusif", "luxury"];
export const DEFAULT_PACKAGE = "premium";

const TIER_RANK = { premium: 1, eksklusif: 2, luxury: 3 };

/**
 * Portrait frame silhouettes couples can pick for the Kedua Mempelai section.
 * "auto" keeps the theme's authentic cultural frame (e.g. gunungan for Jawa,
 * gonjong for Minang/Toraja), while Eksklusif and Luxury unlock extra classic
 * & sculptural shapes without mixing regional cultural symbols.
 */
export const PORTRAIT_FRAMES = [
  { id: "auto", label: "Bawaan tema", minTier: "premium" },
  { id: "arch", label: "Lengkung klasik", minTier: "eksklusif" },
  { id: "oval", label: "Medali oval", minTier: "eksklusif" },
  { id: "circle", label: "Lingkaran tondo", minTier: "eksklusif" },
  { id: "pointed", label: "Kubah runcing", minTier: "eksklusif" },
  { id: "deco", label: "Art Deco", minTier: "eksklusif" },
  { id: "rounded", label: "Sudut lembut", minTier: "eksklusif" },
  { id: "rect", label: "Editorial tegas", minTier: "eksklusif" },
  { id: "scallop", label: "Kelopak bunga", minTier: "luxury" },
  { id: "octagon", label: "Permata segi-8", minTier: "luxury" },
  { id: "moroccan", label: "Kubah kerajaan", minTier: "luxury" },
  { id: "hex", label: "Perisai segi-6", minTier: "luxury" },
];

export const isPortraitFrameId = (id) => PORTRAIT_FRAMES.some((f) => f.id === id);

export function isFrameAllowedForPackage(frameId, pkgId = DEFAULT_PACKAGE) {
  const f = PORTRAIT_FRAMES.find((x) => x.id === frameId);
  if (!f) return false;
  return (TIER_RANK[pkgId] || 1) >= (TIER_RANK[f.minTier] || 1);
}

export function allowedFramesForPackage(pkgId = DEFAULT_PACKAGE) {
  return PORTRAIT_FRAMES.filter((f) => isFrameAllowedForPackage(f.id, pkgId));
}

export function resolvePortraitFrameId(frameId, pkgId = DEFAULT_PACKAGE) {
  return isFrameAllowedForPackage(frameId, pkgId) ? frameId : "auto";
}

export const INVITATION_PACKAGES = [
  {
    id: "premium",
    name: "Premium",
    tagline: "Semua yang wajib ada di undangan.",
    cover: "card",
    coverLabel: "Sampul kartu",
    frameTier: "simple",
    frameLabel: "Bingkai tunggal bawaan tema",
    listPrice: 150000,
    price: 115000,
    activeMonths: 3,
    limits: { photos: 4, accounts: 1, storyItems: 0 },
    features: {
      customFrame: false,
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
    frameTier: "double",
    frameLabel: "Bingkai ganda + 8 pilihan bentuk",
    listPrice: 200000,
    price: 140000,
    activeMonths: 6,
    popular: true,
    limits: { photos: 10, accounts: 2, storyItems: 5 },
    features: {
      customFrame: true,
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
    frameTier: "royal",
    frameLabel: "Bingkai mahkota ornamen + 12 bentuk",
    listPrice: 299000,
    price: 229000,
    activeMonths: 9,
    limits: { photos: 15, accounts: 3, storyItems: 8 },
    features: {
      customFrame: true,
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
  { label: "Bingkai foto mempelai", get: (p) => p.frameLabel },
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
