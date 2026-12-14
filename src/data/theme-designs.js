/**
 * Design specification for every invitation theme in themes.json.
 *
 * themes.json keeps the catalogue data (name, description, price, swatches).
 * This file decides how each theme actually looks:
 *  - palette   : colour roles, chosen so body text stays readable (WCAG AA)
 *  - fonts     : heading / script / body families (Google Fonts)
 *  - motif     : cultural emblem drawn by components/invitations/motifs.js
 *  - pattern   : background tile drawn by the same file
 *  - corner    : corner flourish family
 *  - frame     : photo frame shape for the couple portraits
 *  - faith     : default greeting, quote and ceremony wording
 *  - style     : "ornate" (traditional, centred, framed) or "modern" (editorial)
 */

const f = (heading, script, body) => ({ heading, script, body });

export const THEME_DESIGNS = {
  /* ------------------------------------------------------------ Nusantara */
  "lokal-sunda-priangan": {
    palette: { bg: "#F3F6F0", surface: "#FFFFFF", ink: "#23403A", accent: "#9A7B3F", accent2: "#8FBC8F", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Great Vibes", "Lora"),
    motif: "siger", pattern: "melati", corner: "vine", frame: "arch", faith: "islam", style: "ornate",
    region: "Sunda · Parahyangan", salam: "Sampurasun",
  },
  "lokal-sunda-cirebonan": {
    palette: { bg: "#0F2236", surface: "#152F4A", ink: "#F0F4F8", accent: "#D4AF37", accent2: "#A3262A", onAccent: "#0F2236", dark: true },
    fonts: f("Cinzel", "Pinyon Script", "Lora"),
    motif: "megamendung", pattern: "megamendung", corner: "cloud", frame: "arch", faith: "islam", style: "ornate",
    region: "Cirebon · Pesisir Utara", salam: "Sampurasun",
  },
  "lokal-sunda-banten": {
    palette: { bg: "#FBF6EC", surface: "#FFFFFF", ink: "#161616", accent: "#A88317", accent2: "#161616", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Tangerine", "EB Garamond"),
    motif: "menara", pattern: "surosowan", corner: "bracket", frame: "pointed", faith: "islam", style: "ornate",
    region: "Banten · Surosowan", salam: "Sampurasun",
  },
  "lokal-sunda-pasundan": {
    palette: { bg: "#FBF7EF", surface: "#FFFFFF", ink: "#3E2723", accent: "#5F8235", accent2: "#8D6E63", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Dancing Script", "Lora"),
    motif: "kujang", pattern: "bilik", corner: "vine", frame: "rounded", faith: "islam", style: "ornate",
    region: "Sunda · Galuh", salam: "Sampurasun",
  },
  "lokal-javanese-heritage": {
    palette: { bg: "#2B1D16", surface: "#3A281E", ink: "#FFF8E1", accent: "#D4AF37", accent2: "#8A5A3C", onAccent: "#2B1D16", dark: true },
    fonts: f("Cinzel", "Great Vibes", "EB Garamond"),
    motif: "gunungan", pattern: "kawung", corner: "vine", frame: "gunungan", faith: "islam", style: "ornate",
    region: "Jawa · Batik Soga", salam: "Sugeng Rawuh",
  },
  "lokal-jawa-keraton": {
    palette: { bg: "#14291A", surface: "#1C3624", ink: "#F5E9CF", accent: "#D4AF37", accent2: "#5B7A4A", onAccent: "#14291A", dark: true },
    fonts: f("Cinzel Decorative", "Pinyon Script", "Cormorant Garamond"),
    motif: "gunungan", pattern: "sidomukti", corner: "vine", frame: "gunungan", faith: "islam", style: "ornate",
    region: "Jawa · Keraton Surakarta", salam: "Sugeng Rawuh",
  },
  "lokal-balinese-agung": {
    palette: { bg: "#FFFBEA", surface: "#FFFFFF", ink: "#4A3410", accent: "#A87A0B", accent2: "#E0B83A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Alex Brush", "EB Garamond"),
    motif: "candi", pattern: "patra", corner: "vine", frame: "pointed", faith: "hindu", style: "ornate",
    region: "Bali · Pulau Dewata", salam: "Om Swastiastu",
  },
  "lokal-minang-gadang": {
    palette: { bg: "#4A0B0B", surface: "#5C1111", ink: "#FFE8D2", accent: "#D4AF37", accent2: "#8F1D1D", onAccent: "#4A0B0B", dark: true },
    fonts: f("Cinzel Decorative", "Great Vibes", "Lora"),
    motif: "gonjong", pattern: "rabuang", corner: "bracket", frame: "gonjong", faith: "islam", style: "ornate",
    region: "Minangkabau · Ranah Minang", salam: "Assalamu'alaikum",
  },
  "lokal-batak-ulos": {
    palette: { bg: "#161616", surface: "#222222", ink: "#F5F5F5", accent: "#E2725B", accent2: "#A31F1F", onAccent: "#161616", dark: true },
    fonts: f("Marcellus", "Allura", "Montserrat"),
    motif: "gorga", pattern: "ulos", corner: "tribal", frame: "rounded", faith: "kristen", style: "ornate",
    region: "Batak · Tano Batak", salam: "Horas!",
  },
  "lokal-bugis-mappacci": {
    palette: { bg: "#003B1C", surface: "#004B23", ink: "#F0FFF0", accent: "#E3C04F", accent2: "#0A7A3A", onAccent: "#003B1C", dark: true },
    fonts: f("Cinzel", "Parisienne", "Lora"),
    motif: "walasuji", pattern: "sabbe", corner: "bracket", frame: "arch", faith: "islam", style: "ornate",
    region: "Bugis · Sulawesi Selatan", salam: "Tabe'",
  },
  "lokal-dayak-borneo": {
    palette: { bg: "#111111", surface: "#1C1C1C", ink: "#FFFFFF", accent: "#FFCC00", accent2: "#C62828", onAccent: "#111111", dark: true },
    fonts: f("Montserrat", "Sacramento", "Montserrat"),
    motif: "dayak", pattern: "dayak", corner: "tribal", frame: "rounded", faith: "umum", style: "modern",
    region: "Dayak · Borneo", salam: "Adil Ka' Talino",
  },
  "lokal-palembang-sriwijaya": {
    palette: { bg: "#560A0A", surface: "#6A1010", ink: "#FFF5EE", accent: "#D4AF37", accent2: "#B8860B", onAccent: "#560A0A", dark: true },
    fonts: f("Cinzel Decorative", "Pinyon Script", "EB Garamond"),
    motif: "songket", pattern: "songket", corner: "bracket", frame: "pointed", faith: "islam", style: "ornate",
    region: "Palembang · Sriwijaya", salam: "Assalamu'alaikum",
  },
  "lokal-betawi-pesisir": {
    palette: { bg: "#FFFDF3", surface: "#FFFFFF", ink: "#5B2340", accent: "#C8467F", accent2: "#5DA85D", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Dancing Script", "Quicksand"),
    motif: "betawi", pattern: "gigibalang", corner: "vine", frame: "rounded", faith: "islam", style: "ornate",
    region: "Betawi · Batavia", salam: "Assalamu'alaikum",
  },
  "lokal-maluku-mutiara": {
    palette: { bg: "#0B1E4A", surface: "#102A60", ink: "#F5FFFA", accent: "#BFE6EE", accent2: "#4682B4", onAccent: "#0B1E4A", dark: true },
    fonts: f("Cormorant Garamond", "Allura", "Montserrat"),
    motif: "mutiara", pattern: "waves", corner: "cloud", frame: "circle", faith: "umum", style: "ornate",
    region: "Maluku · Kepulauan Rempah", salam: "Salam Pela Gandong",
  },
  "lokal-ntt-tenun": {
    palette: { bg: "#FFF8EC", surface: "#FFFFFF", ink: "#4A2511", accent: "#B8501A", accent2: "#F0952B", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Sacramento", "Quicksand"),
    motif: "ikat", pattern: "ikat", corner: "tribal", frame: "rounded", faith: "kristen", style: "ornate",
    region: "Nusa Tenggara Timur", salam: "Salam sejahtera",
  },
  "lokal-papua-asmat": {
    palette: { bg: "#1E1E1E", surface: "#2A2A2A", ink: "#F5DEB3", accent: "#E2725B", accent2: "#8B5A3C", onAccent: "#1E1E1E", dark: true },
    fonts: f("Montserrat", "Allura", "Montserrat"),
    motif: "asmat", pattern: "asmat", corner: "tribal", frame: "rect", faith: "kristen", style: "modern",
    region: "Papua · Asmat", salam: "Salam sejahtera",
  },

  /* ------------------------------------------------------------- Nasional */
  "nasional-modern-minimalist": {
    palette: { bg: "#FFFFFF", surface: "#F5F5F4", ink: "#1F2937", accent: "#1F2937", accent2: "#9CA3AF", onAccent: "#FFFFFF", dark: false },
    fonts: f("Italiana", "Allura", "Montserrat"),
    motif: "line", pattern: "none", corner: "none", frame: "rect", faith: "islam", style: "modern",
  },
  "nasional-rustic-warmth": {
    palette: { bg: "#FAF5EF", surface: "#FFFFFF", ink: "#3F4628", accent: "#9C6B3E", accent2: "#606C38", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Dancing Script", "Lora"),
    motif: "eucalyptus", pattern: "leaves", corner: "vine", frame: "arch", faith: "islam", style: "ornate",
  },
  "nasional-monochrome-elegance": {
    palette: { bg: "#0A0A0A", surface: "#161616", ink: "#F8F8F8", accent: "#F8F8F8", accent2: "#A3A3A3", onAccent: "#0A0A0A", dark: true },
    fonts: f("Bodoni Moda", "Parisienne", "Montserrat"),
    motif: "monogram", pattern: "pinstripe", corner: "none", frame: "rect", faith: "islam", style: "modern",
  },
  "nasional-blush-peony": {
    palette: { bg: "#FFF5F7", surface: "#FFFFFF", ink: "#5C1D48", accent: "#C2578B", accent2: "#F7C6D6", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Great Vibes", "Quicksand"),
    motif: "peony", pattern: "petals", corner: "vine", frame: "oval", faith: "islam", style: "ornate",
  },
  "nasional-royal-navy-gold": {
    palette: { bg: "#0A1128", surface: "#1C2541", ink: "#E2E8F0", accent: "#D4AF37", accent2: "#3A4A7A", onAccent: "#0A1128", dark: true },
    fonts: f("Cinzel", "Pinyon Script", "Cormorant Garamond"),
    motif: "crest", pattern: "damask", corner: "bracket", frame: "arch", faith: "islam", style: "ornate",
  },
  "nasional-emerald-botanical": {
    palette: { bg: "#064E3B", surface: "#075E47", ink: "#F9FAFB", accent: "#D4AF37", accent2: "#34D399", onAccent: "#064E3B", dark: true },
    fonts: f("Cormorant Garamond", "Parisienne", "Lora"),
    motif: "fern", pattern: "leaves", corner: "vine", frame: "arch", faith: "islam", style: "ornate",
  },
  "nasional-terracotta-sunset": {
    palette: { bg: "#FFF5EE", surface: "#FFFFFF", ink: "#6B3410", accent: "#B84C35", accent2: "#E2A07A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Sacramento", "Josefin Sans"),
    motif: "sunarch", pattern: "arches", corner: "none", frame: "arch", faith: "islam", style: "modern",
  },
  "nasional-sapphire-starlight": {
    palette: { bg: "#0F172A", surface: "#1E293B", ink: "#E2E8F0", accent: "#7DD3FC", accent2: "#CBD5E1", onAccent: "#0F172A", dark: true },
    fonts: f("Cinzel", "Allura", "Josefin Sans"),
    motif: "starlight", pattern: "stars", corner: "none", frame: "circle", faith: "islam", style: "ornate",
  },
  "nasional-ivory-pearl": {
    palette: { bg: "#FFFFF4", surface: "#FFFFFF", ink: "#4A4438", accent: "#857A64", accent2: "#D8D4C8", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Pinyon Script", "EB Garamond"),
    motif: "pearls", pattern: "dots", corner: "vine", frame: "oval", faith: "islam", style: "ornate",
  },
  "nasional-rose-gold": {
    palette: { bg: "#FBF3F1", surface: "#FFFFFF", ink: "#5E3A40", accent: "#A65D69", accent2: "#E0BFB8", onAccent: "#FFFFFF", dark: false },
    fonts: f("Bodoni Moda", "Great Vibes", "Josefin Sans"),
    motif: "geo", pattern: "geo", corner: "bracket", frame: "hex", faith: "islam", style: "modern",
  },
  "nasional-classic-marble": {
    palette: { bg: "#F0F4F8", surface: "#FFFFFF", ink: "#102A43", accent: "#52708F", accent2: "#BCCCDC", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Tangerine", "Cormorant Garamond"),
    motif: "pillars", pattern: "marble", corner: "bracket", frame: "arch", faith: "islam", style: "ornate",
  },
  "nasional-champagne": {
    palette: { bg: "#FBF4E6", surface: "#FFFFFF", ink: "#4E4227", accent: "#97814A", accent2: "#E5D0A1", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Alex Brush", "Josefin Sans"),
    motif: "champagne", pattern: "sparkle", corner: "bracket", frame: "arch", faith: "islam", style: "ornate",
  },

  /* -------------------------------------------------------- Internasional */
  "int-victorian-classic": {
    palette: { bg: "#FFF0F5", surface: "#FFFFFF", ink: "#5A1520", accent: "#8B0000", accent2: "#B38B6D", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Pinyon Script", "EB Garamond"),
    motif: "filigree", pattern: "damask", corner: "vine", frame: "oval", faith: "umum", style: "ornate",
  },
  "int-oriental-mandarin": {
    palette: { bg: "#9E1730", surface: "#B21E38", ink: "#FFF6E0", accent: "#FFD54A", accent2: "#6E0D1C", onAccent: "#6E0D1C", dark: true },
    fonts: f("Cinzel", "Great Vibes", "Lora"),
    motif: "oriental", pattern: "lattice", corner: "cloud", frame: "circle", faith: "tionghoa", style: "ornate",
  },
  "int-mediterranean": {
    palette: { bg: "#FFFFFF", surface: "#F2F7FC", ink: "#0D2F66", accent: "#0047AB", accent2: "#7A7A1F", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Parisienne", "Montserrat"),
    motif: "santorini", pattern: "azulejo", corner: "none", frame: "arch", faith: "umum", style: "modern",
  },
  "int-hollywood-glam": {
    palette: { bg: "#000000", surface: "#141414", ink: "#F3EBD3", accent: "#D4AF37", accent2: "#6B5A1E", onAccent: "#000000", dark: true },
    fonts: f("Poiret One", "Great Vibes", "Josefin Sans"),
    motif: "deco", pattern: "deco", corner: "deco", frame: "deco", faith: "umum", style: "modern",
  },
  "int-french-chateau": {
    palette: { bg: "#F4F6FB", surface: "#FFFFFF", ink: "#3A4A66", accent: "#5E77A0", accent2: "#DCDCF5", onAccent: "#FFFFFF", dark: false },
    fonts: f("Italiana", "Pinyon Script", "Cormorant Garamond"),
    motif: "fleur", pattern: "trellis", corner: "vine", frame: "oval", faith: "umum", style: "ornate",
  },
  "int-japanese-zen": {
    palette: { bg: "#FDF8F3", surface: "#FFFFFF", ink: "#3B2F2F", accent: "#C4577A", accent2: "#DEB887", onAccent: "#FFFFFF", dark: false },
    fonts: f("Noto Serif JP", "Sacramento", "Quicksand"),
    motif: "sakura", pattern: "seigaiha", corner: "none", frame: "circle", faith: "umum", style: "modern",
  },
  "int-boho-moroccan": {
    palette: { bg: "#F7EADB", surface: "#FFF8F0", ink: "#4A2512", accent: "#9A4A28", accent2: "#C19A6B", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Parisienne", "Lora"),
    motif: "moroccan", pattern: "zellige", corner: "bracket", frame: "moroccan", faith: "umum", style: "ornate",
  },
  "int-scandinavian": {
    palette: { bg: "#F7F6F3", surface: "#FFFFFF", ink: "#2E2E2E", accent: "#8E714C", accent2: "#C9C2B6", onAccent: "#FFFFFF", dark: false },
    fonts: f("Josefin Sans", "Sacramento", "Josefin Sans"),
    motif: "nordic", pattern: "none", corner: "none", frame: "rect", faith: "umum", style: "modern",
  },
  "int-indian-royalty": {
    palette: { bg: "#5B0A3A", surface: "#6E0F47", ink: "#FFE9F1", accent: "#FFC233", accent2: "#FF6A2B", onAccent: "#5B0A3A", dark: true },
    fonts: f("Cinzel Decorative", "Great Vibes", "Lora"),
    motif: "mandala", pattern: "paisley", corner: "vine", frame: "moroccan", faith: "umum", style: "ornate",
  },
  "int-korean-pastel": {
    palette: { bg: "#FFF4EC", surface: "#FFFFFF", ink: "#5A4560", accent: "#C9765A", accent2: "#E3CCE3", onAccent: "#FFFFFF", dark: false },
    fonts: f("Quicksand", "Dancing Script", "Quicksand"),
    motif: "korean", pattern: "dots", corner: "none", frame: "rounded", faith: "umum", style: "modern",
  },
  "int-autumn-new-york": {
    palette: { bg: "#FBF1E3", surface: "#FFFFFF", ink: "#4A2614", accent: "#A84C18", accent2: "#D2691E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Allura", "Lora"),
    motif: "maple", pattern: "maple", corner: "vine", frame: "arch", faith: "umum", style: "ornate",
  },
  "int-tuscan-vineyard": {
    palette: { bg: "#F7F2DC", surface: "#FFFDF2", ink: "#2F3A18", accent: "#556B2F", accent2: "#5B2A86", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Tangerine", "EB Garamond"),
    motif: "vineyard", pattern: "vine", corner: "vine", frame: "arch", faith: "umum", style: "ornate",
  },
};

const FALLBACK = THEME_DESIGNS["nasional-modern-minimalist"];

export function getThemeDesign(themeId) {
  return THEME_DESIGNS[themeId] || FALLBACK;
}

/** Tier follows the cover style already used for pricing in themes.json. */
export function themeTier(theme) {
  if (theme?.coverStyle === "envelope") return "Luxury";
  if (theme?.coverStyle === "arch") return "Eksklusif";
  return "Premium";
}

/** Google Fonts stylesheet URL for a design. */
export function fontHref(design) {
  const weights = {
    "Cormorant Garamond": "ital,wght@0,400;0,500;0,600;1,400",
    "EB Garamond": "ital,wght@0,400;0,500;1,400",
    Lora: "ital,wght@0,400;0,500;0,600;1,400",
    Montserrat: "wght@300;400;500;600;700",
    Quicksand: "wght@400;500;600;700",
    "Josefin Sans": "wght@300;400;600",
    "Playfair Display": "ital,wght@0,400;0,600;1,400",
    Cinzel: "wght@400;600;700",
    "Cinzel Decorative": "wght@400;700",
    "Bodoni Moda": "ital,wght@0,400;0,600;1,400",
    "Noto Serif JP": "wght@400;600",
    Marcellus: "",
    Italiana: "",
    "Poiret One": "",
  };
  const fams = [...new Set([design.fonts.heading, design.fonts.script, design.fonts.body])];
  const q = fams
    .map((name) => {
      const w = weights[name];
      return "family=" + name.replace(/ /g, "+") + (w ? ":" + w : "");
    })
    .join("&");
  return `https://fonts.googleapis.com/css2?${q}&display=swap`;
}

/* --------------------------------------------------------------- Wording */

export const FAITH_COPY = {
  islam: {
    greeting: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    opening:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:",
    closing:
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    farewell: "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
    ceremony: "Akad Nikah",
    quote: {
      text:
        "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu isteri-isteri dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
      source: "QS. Ar-Rum: 21",
    },
  },
  kristen: {
    greeting: "Salam sejahtera dalam kasih Tuhan",
    opening:
      "Dengan mengucap syukur atas kasih karunia Tuhan, kami bermaksud menyelenggarakan pernikahan putra-putri kami:",
    closing:
      "Merupakan suatu sukacita bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    farewell: "Tuhan memberkati",
    ceremony: "Pemberkatan Nikah",
    quote: {
      text:
        "Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.",
      source: "Matius 19:6",
    },
  },
  hindu: {
    greeting: "Om Swastiastu",
    opening:
      "Atas Asung Kertha Wara Nugraha Ida Sang Hyang Widhi Wasa, kami bermaksud menyelenggarakan upacara pawiwahan putra-putri kami:",
    closing:
      "Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    farewell: "Om Shanti, Shanti, Shanti Om",
    ceremony: "Upacara Pawiwahan",
    quote: {
      text:
        "Hendaknya supaya hubungan yang setia berlangsung sampai mati, singkatnya ini harus dianggap sebagai hukum tertinggi sebagai suami istri.",
      source: "Manawa Dharmasastra IX.101",
    },
  },
  tionghoa: {
    greeting: "Dengan penuh sukacita",
    opening: "Dengan penuh sukacita, kami mengundang Anda untuk merayakan hari pernikahan kami:",
    closing:
      "Kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan kebahagiaan yang sempurna bagi kami.",
    farewell: "Terima kasih",
    ceremony: "Upacara Pernikahan",
    quote: { text: "执子之手，与子偕老 — Kugenggam tanganmu, untuk menua bersamamu.", source: "Shijing (Kitab Puisi)" },
  },
  umum: {
    greeting: "Dengan penuh sukacita",
    opening: "Dengan penuh sukacita, kami mengundang Anda untuk merayakan hari pernikahan kami:",
    closing:
      "Kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan kebahagiaan yang sempurna bagi kami.",
    farewell: "Terima kasih",
    ceremony: "Upacara Pernikahan",
    quote: {
      text:
        "Cinta tidak terdiri dari saling memandang, melainkan memandang bersama ke arah yang sama.",
      source: "Antoine de Saint-Exupéry",
    },
  },
};

/** Regional greetings that replace the generic opening line. */
export const REGIONAL_FAREWELL = {
  "lokal-batak-ulos": "Horas, horas, horas!",
};
