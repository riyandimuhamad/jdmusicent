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
    palette: { bg: "#F3F6F0", surface: "#FFFFFF", ink: "#23403A", accent: "#8D7139", accent2: "#8FBC8F", onAccent: "#FFFFFF", dark: false },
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
    palette: { bg: "#FBF6EC", surface: "#FFFFFF", ink: "#161616", accent: "#907013", accent2: "#161616", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Tangerine", "EB Garamond"),
    motif: "menara", pattern: "surosowan", corner: "bracket", frame: "pointed", faith: "islam", style: "ornate",
    region: "Banten · Surosowan", salam: "Sampurasun",
  },
  "lokal-sunda-pasundan": {
    palette: { bg: "#FBF7EF", surface: "#FFFFFF", ink: "#3E2723", accent: "#5D7F33", accent2: "#8D6E63", onAccent: "#FFFFFF", dark: false },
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
    palette: { bg: "#FFFBEA", surface: "#FFFFFF", ink: "#4A3410", accent: "#976D09", accent2: "#E0B83A", onAccent: "#FFFFFF", dark: false },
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
    region: "Dayak · Kalimantan", salam: "Adil Ka' Talino",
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
    region: "Maluku · Kepulauan Rempah", salam: "",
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
  "lokal-aceh-meukeutop": {
    palette: { bg: "#15110E", surface: "#211A15", ink: "#F4EBDD", accent: "#D9A933", accent2: "#C0453A", onAccent: "#15110E", dark: true },
    fonts: f("Amiri", "Pinyon Script", "EB Garamond"),
    motif: "kubah", pattern: "tumpal", corner: "bracket", frame: "pointed", faith: "islam", style: "ornate",
    region: "Aceh · Serambi Mekkah", salam: "Assalamu'alaikum",
  },
  "lokal-lampung-tapis": {
    palette: { bg: "#FAF3E6", surface: "#FFFFFF", ink: "#2A1A12", accent: "#8F6820", accent2: "#8E2A2A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Great Vibes", "Lora"),
    motif: "siger", pattern: "tapis", corner: "bracket", frame: "arch", faith: "islam", style: "ornate",
    region: "Lampung · Sai Bumi Ruwa Jurai", salam: "Tabik Pun",
  },
  "lokal-toraja-tongkonan": {
    palette: { bg: "#1A1210", surface: "#261A16", ink: "#F3E7DA", accent: "#D4A445", accent2: "#C2483A", onAccent: "#1A1210", dark: true },
    fonts: f("Cinzel Decorative", "Alex Brush", "EB Garamond"),
    motif: "tongkonan", pattern: "pasura", corner: "tribal", frame: "gonjong", faith: "kristen", style: "ornate",
    region: "Toraja · Sulawesi Selatan", salam: "Salam sejahtera",
  },
  "lokal-sasak-lombok": {
    palette: { bg: "#F6EFE3", surface: "#FFFDF8", ink: "#33251A", accent: "#8A5A2B", accent2: "#2F5D50", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Allura", "Lora"),
    motif: "lumbung", pattern: "ikat", corner: "tribal", frame: "arch", faith: "islam", style: "ornate",
    region: "Sasak · Lombok", salam: "",
  },
  "lokal-makassar-pinisi": {
    palette: { bg: "#0E2A3B", surface: "#13364B", ink: "#EAF2F4", accent: "#E0B15C", accent2: "#7FC1C6", onAccent: "#0E2A3B", dark: true },
    fonts: f("Cinzel", "Parisienne", "Lora"),
    motif: "pinisi", pattern: "waves", corner: "none", frame: "oval", faith: "islam", style: "ornate",
    region: "Makassar · Sulawesi Selatan", salam: "Tabe'",
  },
  "lokal-minahasa-kawanua": {
    palette: { bg: "#F1F6F2", surface: "#FFFFFF", ink: "#1E3A2F", accent: "#2C7454", accent2: "#B88D3E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Great Vibes", "Quicksand"),
    motif: "fern", pattern: "leaves", corner: "vine", frame: "rounded", faith: "kristen", style: "modern",
    region: "Minahasa · Sulawesi Utara", salam: "Tabea",
  },
  "lokal-banjar-sasirangan": {
    palette: { bg: "#FBF5EC", surface: "#FFFFFF", ink: "#2B2233", accent: "#7A3E8E", accent2: "#C27A1E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Dancing Script", "Lora"),
    motif: "bubungan", pattern: "sasirangan", corner: "vine", frame: "arch", faith: "islam", style: "ornate",
    region: "Banjar · Kalimantan Selatan", salam: "Assalamu'alaikum",
  },
  "lokal-riau-melayu": {
    palette: { bg: "#FFF8E6", surface: "#FFFFFF", ink: "#2E2410", accent: "#8A6C12", accent2: "#1F5E3A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Pinyon Script", "EB Garamond"),
    motif: "selembayung", pattern: "songket", corner: "bracket", frame: "pointed", faith: "islam", style: "ornate",
    region: "Melayu · Riau", salam: "Assalamu'alaikum",
  },
  "lokal-bengkulu-rafflesia": {
    palette: { bg: "#FBF1EC", surface: "#FFFFFF", ink: "#3A1F1A", accent: "#A23E2C", accent2: "#B88A3E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Alex Brush", "Lora"),
    motif: "rafflesia", pattern: "petals", corner: "vine", frame: "circle", faith: "islam", style: "ornate",
    region: "Bengkulu · Bumi Rafflesia", salam: "Assalamu'alaikum",
  },
  "lokal-jogja-joglo": {
    palette: { bg: "#2A1C12", surface: "#362516", ink: "#F2E6D3", accent: "#CFA85A", accent2: "#C7884B", onAccent: "#2A1C12", dark: true },
    fonts: f("Cinzel", "Tangerine", "Cormorant Garamond"),
    motif: "joglo", pattern: "truntum", corner: "bracket", frame: "gunungan", faith: "islam", style: "ornate",
    region: "Jawa · Keraton Yogyakarta", salam: "Sugeng Rawuh",
  },
  "lokal-lasem-pesisir": {
    palette: { bg: "#FAF0E8", surface: "#FFFFFF", ink: "#2A1515", accent: "#A3262A", accent2: "#1F4E5F", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Parisienne", "Lora"),
    motif: "oriental", pattern: "lattice", corner: "cloud", frame: "rounded", faith: "tionghoa", style: "ornate",
    region: "Lasem · Pesisir Utara Jawa", salam: "Salam bahagia",
  },
  "lokal-peranakan-nyonya": {
    palette: { bg: "#F7F1EA", surface: "#FFFFFF", ink: "#2B1E2A", accent: "#B04B6E", accent2: "#2E7D74", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Great Vibes", "Lora"),
    motif: "peony", pattern: "azulejo", corner: "cloud", frame: "rounded", faith: "tionghoa", style: "ornate",
    region: "Tionghoa Peranakan · Semarang", salam: "Salam bahagia",
  },
  "lokal-ternate-rempah": {
    palette: { bg: "#F8F3EA", surface: "#FFFFFF", ink: "#2D2416", accent: "#8A5A1E", accent2: "#2F6B4F", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Dancing Script", "Lora"),
    motif: "cengkeh", pattern: "dots", corner: "vine", frame: "arch", faith: "islam", style: "ornate",
    region: "Maluku Utara · Kesultanan Ternate", salam: "Assalamu'alaikum",
  },
  "lokal-sumba-hinggi": {
    palette: { bg: "#1B1A24", surface: "#25232F", ink: "#F1E9DE", accent: "#D69A4A", accent2: "#5E7FB5", onAccent: "#1B1A24", dark: true },
    fonts: f("Cinzel", "Alex Brush", "EB Garamond"),
    motif: "ikat", pattern: "tumpal", corner: "tribal", frame: "hex", faith: "kristen", style: "ornate",
    region: "Sumba · Nusa Tenggara Timur", salam: "Salam sejahtera",
  },
  "lokal-bali-ubud": {
    palette: { bg: "#F2F5EE", surface: "#FFFFFF", ink: "#203026", accent: "#3E7B53", accent2: "#C6913A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Allura", "Lora"),
    motif: "lotus", pattern: "leaves", corner: "vine", frame: "arch", faith: "hindu", style: "modern",
    region: "Bali · Ubud", salam: "Om Swastiastu",
  },
  "lokal-majapahit-surya": {
    palette: { bg: "#1C1611", surface: "#28201A", ink: "#F1E5D0", accent: "#D8A24A", accent2: "#A65A3A", onAccent: "#1C1611", dark: true },
    fonts: f("Cinzel Decorative", "Pinyon Script", "Cormorant Garamond"),
    motif: "surya", pattern: "sidomukti", corner: "bracket", frame: "gunungan", faith: "umum", style: "ornate",
    region: "Jawa Timur · Trowulan", salam: "Rahayu",
  },
  "lokal-kudus-menara": {
    palette: { bg: "#F6F1E7", surface: "#FFFFFF", ink: "#2B2018", accent: "#8E4A2C", accent2: "#B48A3E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Great Vibes", "EB Garamond"),
    motif: "menara", pattern: "kawung", corner: "bracket", frame: "pointed", faith: "islam", style: "ornate",
    region: "Kudus · Jawa Tengah", salam: "Assalamu'alaikum",
  },
  "lokal-bogor-pakuan": {
    palette: { bg: "#EEF3EF", surface: "#FFFFFF", ink: "#1D3328", accent: "#356B4A", accent2: "#A88A4C", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Tangerine", "Lora"),
    motif: "kujang", pattern: "bilik", corner: "vine", frame: "arch", faith: "islam", style: "ornate",
    region: "Sunda · Pakuan Pajajaran", salam: "Sampurasun",
  },
  "lokal-singkawang-cap-go": {
    palette: { bg: "#2A0F12", surface: "#3A1519", ink: "#F8E9DD", accent: "#E3B04B", accent2: "#D9443C", onAccent: "#2A0F12", dark: true },
    fonts: f("Playfair Display", "Great Vibes", "Lora"),
    motif: "lampion", pattern: "lattice", corner: "cloud", frame: "circle", faith: "tionghoa", style: "ornate",
    region: "Singkawang · Kalimantan Barat", salam: "Salam bahagia",
  },
  "lokal-pontianak-khatulistiwa": {
    palette: { bg: "#F5F2EA", surface: "#FFFFFF", ink: "#22303A", accent: "#2F5F7A", accent2: "#C09440", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Parisienne", "Quicksand"),
    motif: "sunarch", pattern: "insang", corner: "none", frame: "arch", faith: "islam", style: "modern",
    region: "Pontianak · Kalimantan Barat", salam: "Assalamu'alaikum",
  },
  "lokal-osing-banyuwangi": {
    palette: { bg: "#FAF4EC", surface: "#FFFFFF", ink: "#2C1D1A", accent: "#9B3B2E", accent2: "#2E5E58", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Alex Brush", "Lora"),
    motif: "filigree", pattern: "gajaholing", corner: "vine", frame: "oval", faith: "islam", style: "ornate",
    region: "Osing · Banyuwangi", salam: "Assalamu'alaikum",
  },
  "lokal-papua-cenderawasih": {
    palette: { bg: "#10231C", surface: "#163026", ink: "#EEF2E6", accent: "#E2B84E", accent2: "#E07A3C", onAccent: "#10231C", dark: true },
    fonts: f("Josefin Sans", "Sacramento", "Josefin Sans"),
    motif: "cenderawasih", pattern: "leaves", corner: "none", frame: "rounded", faith: "kristen", style: "modern",
    region: "Papua · Tanah Cenderawasih", salam: "Salam sejahtera",
  },

  "lokal-jambi-angso-duo": {
    palette: { bg: "#F6F1E6", surface: "#FFFFFF", ink: "#2A2318", accent: "#8E2F2F", accent2: "#2F4F6B", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Great Vibes", "Lora"),
    motif: "angso", pattern: "waves", corner: "vine", frame: "arch", faith: "islam", style: "ornate",
    region: "Jambi · Sungai Batanghari", salam: "Assalamu'alaikum",
  },
  "lokal-karo-siwaluh": {
    palette: { bg: "#F7F0E8", surface: "#FFFFFF", ink: "#2B1B17", accent: "#8F2D25", accent2: "#B88A2E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel Decorative", "Alex Brush", "EB Garamond"),
    motif: "siwaluh", pattern: "ulos", corner: "tribal", frame: "hex", faith: "umum", style: "ornate",
    region: "Karo · Tanah Karo, Sumatera Utara", salam: "Mejuah-juah",
  },
  "lokal-melayu-deli": {
    palette: { bg: "#12261C", surface: "#183225", ink: "#F4EEDB", accent: "#E2BE5A", accent2: "#8FBF98", onAccent: "#12261C", dark: true },
    fonts: f("Amiri", "Pinyon Script", "EB Garamond"),
    motif: "kubah", pattern: "songket", corner: "bracket", frame: "pointed", faith: "islam", style: "ornate",
    region: "Melayu Deli · Medan", salam: "Assalamu'alaikum",
  },
  "lokal-gorontalo-karawo": {
    palette: { bg: "#F8F3F0", surface: "#FFFFFF", ink: "#2C2430", accent: "#7A3E6A", accent2: "#3E7C7A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Allura", "Lora"),
    motif: "karawo", pattern: "karawo", corner: "none", frame: "rect", faith: "islam", style: "modern",
    region: "Gorontalo · Serambi Madinah", salam: "Assalamu'alaikum",
  },
  "lokal-bima-uma-lengge": {
    palette: { bg: "#F6EFE4", surface: "#FFFDF8", ink: "#2E2216", accent: "#8C4A22", accent2: "#2F5A6B", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Dancing Script", "Lora"),
    motif: "lumbung", pattern: "songket", corner: "tribal", frame: "arch", faith: "islam", style: "ornate",
    region: "Mbojo · Bima, Sumbawa", salam: "Assalamu'alaikum",
  },
  "lokal-madura-tanjung-bumi": {
    palette: { bg: "#FBF3EE", surface: "#FFFFFF", ink: "#2A1616", accent: "#A02424", accent2: "#1E4E3E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Great Vibes", "Lora"),
    motif: "kembang", pattern: "petals", corner: "vine", frame: "oval", faith: "islam", style: "ornate",
    region: "Madura · Tanjung Bumi, Bangkalan", salam: "Assalamu'alaikum",
  },
  "lokal-manggarai-waerebo": {
    palette: { bg: "#161A17", surface: "#1F2420", ink: "#EFEBE2", accent: "#D8A84E", accent2: "#C2573F", onAccent: "#161A17", dark: true },
    fonts: f("Cinzel", "Alex Brush", "EB Garamond"),
    motif: "mbaruniang", pattern: "songket", corner: "tribal", frame: "hex", faith: "kristen", style: "ornate",
    region: "Manggarai · Flores, NTT", salam: "Salam sejahtera",
  },
  "lokal-rote-tiilangga": {
    palette: { bg: "#F7F2E8", surface: "#FFFFFF", ink: "#2B2418", accent: "#86601E", accent2: "#2E5D73", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Sacramento", "Quicksand"),
    motif: "tiilangga", pattern: "ikat", corner: "none", frame: "circle", faith: "kristen", style: "modern",
    region: "Rote · Nusa Tenggara Timur", salam: "Salam sejahtera",
  },
  "lokal-pekalongan-buketan": {
    palette: { bg: "#F5F7F6", surface: "#FFFFFF", ink: "#23302D", accent: "#3B6B67", accent2: "#C6728A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Parisienne", "Lora"),
    motif: "kembang", pattern: "petals", corner: "vine", frame: "rounded", faith: "islam", style: "modern",
    region: "Pekalongan · Pesisir Utara Jawa", salam: "Assalamu'alaikum",
  },
  "lokal-penyengat-kepri": {
    palette: { bg: "#F3F6EF", surface: "#FFFFFF", ink: "#1F2E22", accent: "#2F6B46", accent2: "#C9A13A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Amiri", "Great Vibes", "EB Garamond"),
    motif: "kubah", pattern: "tumpal", corner: "bracket", frame: "pointed", faith: "islam", style: "ornate",
    region: "Melayu · Pulau Penyengat, Kepulauan Riau", salam: "Assalamu'alaikum",
  },
  "lokal-koto-gadang-perak": {
    palette: { bg: "#1A1B1F", surface: "#23252A", ink: "#ECEDEF", accent: "#C9CDD4", accent2: "#C29A55", onAccent: "#1A1B1F", dark: true },
    fonts: f("Cinzel", "Pinyon Script", "Cormorant Garamond"),
    motif: "filigree", pattern: "songket", corner: "bracket", frame: "gonjong", faith: "islam", style: "ornate",
    region: "Minangkabau · Koto Gadang", salam: "Assalamu'alaikum",
  },
  "lokal-bangka-cual": {
    palette: { bg: "#FBF4F1", surface: "#FFFFFF", ink: "#2E1F24", accent: "#9A3D52", accent2: "#B68B3A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Alex Brush", "Lora"),
    motif: "kembang", pattern: "songket", corner: "vine", frame: "arch", faith: "islam", style: "ornate",
    region: "Bangka Belitung · Muntok", salam: "Assalamu'alaikum",
  },
  "lokal-mandar-sandeq": {
    palette: { bg: "#EEF4F6", surface: "#FFFFFF", ink: "#1D2C36", accent: "#275C7A", accent2: "#C25B3E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Parisienne", "Quicksand"),
    motif: "sandeq", pattern: "sabbe", corner: "none", frame: "oval", faith: "islam", style: "modern",
    region: "Mandar · Sulawesi Barat", salam: "Assalamu'alaikum",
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
    palette: { bg: "#FFF5F7", surface: "#FFFFFF", ink: "#5C1D48", accent: "#B65182", accent2: "#F7C6D6", onAccent: "#FFFFFF", dark: false },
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
    palette: { bg: "#FFFFF4", surface: "#FFFFFF", ink: "#4A4438", accent: "#7D725E", accent2: "#D8D4C8", onAccent: "#FFFFFF", dark: false },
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
    palette: { bg: "#FBF4E6", surface: "#FFFFFF", ink: "#4E4227", accent: "#847141", accent2: "#E5D0A1", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Alex Brush", "Josefin Sans"),
    motif: "champagne", pattern: "sparkle", corner: "bracket", frame: "arch", faith: "islam", style: "ornate",
  },
  "nasional-sage-linen": {
    palette: { bg: "#F3F4EE", surface: "#FFFFFF", ink: "#2E352C", accent: "#5F7356", accent2: "#B9A27A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Allura", "Quicksand"),
    motif: "eucalyptus", pattern: "leaves", corner: "vine", frame: "arch", faith: "umum", style: "modern",
  },
  "nasional-dusty-blue": {
    palette: { bg: "#EFF3F6", surface: "#FFFFFF", ink: "#24323F", accent: "#4D6A84", accent2: "#B7A07A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Great Vibes", "Quicksand"),
    motif: "fern", pattern: "dots", corner: "vine", frame: "oval", faith: "umum", style: "modern",
  },
  "nasional-burgundy-velvet": {
    palette: { bg: "#2A0E16", surface: "#38131D", ink: "#F6E9EA", accent: "#D9A9A0", accent2: "#C9A15A", onAccent: "#2A0E16", dark: true },
    fonts: f("Bodoni Moda", "Pinyon Script", "Lora"),
    motif: "peony", pattern: "damask", corner: "deco", frame: "arch", faith: "umum", style: "ornate",
  },
  "nasional-lavender-haze": {
    palette: { bg: "#F5F2F8", surface: "#FFFFFF", ink: "#2F2840", accent: "#6E5A99", accent2: "#B79BC9", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Sacramento", "Quicksand"),
    motif: "lavender", pattern: "petals", corner: "vine", frame: "rounded", faith: "umum", style: "modern",
  },
  "nasional-terrazzo": {
    palette: { bg: "#F7F4F0", surface: "#FFFFFF", ink: "#22252A", accent: "#A9552F", accent2: "#5B8A84", onAccent: "#FFFFFF", dark: false },
    fonts: f("Josefin Sans", "Sacramento", "Josefin Sans"),
    motif: "line", pattern: "sparkle", corner: "none", frame: "rect", faith: "umum", style: "modern",
  },
  "nasional-olive-grove": {
    palette: { bg: "#F4F2E6", surface: "#FFFDF5", ink: "#2D3020", accent: "#5E6B2E", accent2: "#A68A4A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Italiana", "Pinyon Script", "Cormorant Garamond"),
    motif: "fern", pattern: "vine", corner: "vine", frame: "arch", faith: "umum", style: "ornate",
  },
  "nasional-midnight-bloom": {
    palette: { bg: "#0F1424", surface: "#161D32", ink: "#ECEEF5", accent: "#D8B26E", accent2: "#9AA6D6", onAccent: "#0F1424", dark: true },
    fonts: f("Playfair Display", "Great Vibes", "Lora"),
    motif: "lotus", pattern: "stars", corner: "deco", frame: "oval", faith: "umum", style: "ornate",
  },
  "nasional-arch-minimal": {
    palette: { bg: "#F6F3EE", surface: "#FFFFFF", ink: "#1F1F1F", accent: "#7E6649", accent2: "#C9B79C", onAccent: "#FFFFFF", dark: false },
    fonts: f("Italiana", "Allura", "Montserrat"),
    motif: "sunarch", pattern: "arches", corner: "none", frame: "arch", faith: "umum", style: "modern",
  },
  "nasional-art-nouveau": {
    palette: { bg: "#F2EEE2", surface: "#FFFDF6", ink: "#2A2A22", accent: "#6F7A3E", accent2: "#B0814A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Parisienne", "EB Garamond"),
    motif: "filigree", pattern: "trellis", corner: "deco", frame: "deco", faith: "umum", style: "ornate",
  },
  "nasional-mocha-cream": {
    palette: { bg: "#F5EEE6", surface: "#FFFFFF", ink: "#2E241D", accent: "#7A5A43", accent2: "#C7A98A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Sacramento", "Montserrat"),
    motif: "monogram", pattern: "pinstripe", corner: "none", frame: "rect", faith: "umum", style: "modern",
  },
  "nasional-coastal-breeze": {
    palette: { bg: "#EEF5F6", surface: "#FFFFFF", ink: "#1E3440", accent: "#2F6F86", accent2: "#D2B48C", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Dancing Script", "Quicksand"),
    motif: "pearls", pattern: "waves", corner: "none", frame: "oval", faith: "umum", style: "modern",
  },
  "nasional-desert-rose": {
    palette: { bg: "#F8EFEA", surface: "#FFFFFF", ink: "#3A2420", accent: "#A35F55", accent2: "#C9A27A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Alex Brush", "Lora"),
    motif: "geo", pattern: "arches", corner: "none", frame: "arch", faith: "umum", style: "modern",
  },
  "nasional-emerald-noir": {
    palette: { bg: "#0D1A16", surface: "#13241F", ink: "#EAF1EC", accent: "#C9A55A", accent2: "#4FA383", onAccent: "#0D1A16", dark: true },
    fonts: f("Bodoni Moda", "Pinyon Script", "Montserrat"),
    motif: "deco", pattern: "deco", corner: "deco", frame: "deco", faith: "umum", style: "ornate",
  },
  "nasional-garden-party": {
    palette: { bg: "#FBF6F2", surface: "#FFFFFF", ink: "#2E2A26", accent: "#B3566B", accent2: "#6E8F5A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Dancing Script", "Quicksand"),
    motif: "peony", pattern: "petals", corner: "vine", frame: "circle", faith: "umum", style: "modern",
  },

  "nasional-batik-kontemporer": {
    palette: { bg: "#F4F3EF", surface: "#FFFFFF", ink: "#1E2430", accent: "#1F3A5F", accent2: "#B48A4A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Josefin Sans", "Sacramento", "Josefin Sans"),
    motif: "kembang", pattern: "kawung", corner: "none", frame: "rect", faith: "umum", style: "modern",
  },
  "nasional-kebaya-modern": {
    palette: { bg: "#FAF5F3", surface: "#FFFFFF", ink: "#2E2428", accent: "#8A5866", accent2: "#C9A88A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Great Vibes", "Lora"),
    motif: "pearls", pattern: "trellis", corner: "vine", frame: "arch", faith: "islam", style: "ornate",
  },
  "nasional-tenun-earth": {
    palette: { bg: "#F5EFE8", surface: "#FFFFFF", ink: "#2E241E", accent: "#9A5636", accent2: "#5E6B4A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Allura", "Montserrat"),
    motif: "ikat", pattern: "ikat", corner: "none", frame: "rect", faith: "umum", style: "modern",
  },
  "nasional-industrial-loft": {
    palette: { bg: "#1C1D1F", surface: "#26282B", ink: "#ECEAE6", accent: "#C8A27A", accent2: "#8A9AA6", onAccent: "#1C1D1F", dark: true },
    fonts: f("Josefin Sans", "Sacramento", "Montserrat"),
    motif: "line", pattern: "pinstripe", corner: "none", frame: "rect", faith: "umum", style: "modern",
  },

  /* -------------------------------------------------------- Internasional */
  "int-victorian-classic": {
    palette: { bg: "#FFF0F5", surface: "#FFFFFF", ink: "#5A1520", accent: "#8B0000", accent2: "#B38B6D", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Pinyon Script", "EB Garamond"),
    motif: "filigree", pattern: "damask", corner: "vine", frame: "oval", faith: "umum", style: "ornate",
    region: "Inggris · era Victoria",
  },
  "int-oriental-mandarin": {
    palette: { bg: "#9E1730", surface: "#8E142A", ink: "#FFF6E0", accent: "#FFD54A", accent2: "#6E0D1C", onAccent: "#6E0D1C", dark: true },
    fonts: f("Cinzel", "Great Vibes", "Lora"),
    motif: "oriental", pattern: "lattice", corner: "cloud", frame: "circle", faith: "tionghoa", style: "ornate",
    region: "Tiongkok",
  },
  "int-mediterranean": {
    palette: { bg: "#FFFFFF", surface: "#F2F7FC", ink: "#0D2F66", accent: "#0047AB", accent2: "#7A7A1F", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Parisienne", "Montserrat"),
    motif: "santorini", pattern: "azulejo", corner: "none", frame: "arch", faith: "umum", style: "modern",
    region: "Mediterania",
  },
  "int-hollywood-glam": {
    palette: { bg: "#000000", surface: "#141414", ink: "#F3EBD3", accent: "#D4AF37", accent2: "#6B5A1E", onAccent: "#000000", dark: true },
    fonts: f("Poiret One", "Great Vibes", "Josefin Sans"),
    motif: "deco", pattern: "deco", corner: "deco", frame: "deco", faith: "umum", style: "modern",
    region: "Amerika Serikat · Hollywood 1930-an",
  },
  "int-french-chateau": {
    palette: { bg: "#F4F6FB", surface: "#FFFFFF", ink: "#3A4A66", accent: "#5E77A0", accent2: "#DCDCF5", onAccent: "#FFFFFF", dark: false },
    fonts: f("Italiana", "Pinyon Script", "Cormorant Garamond"),
    motif: "fleur", pattern: "trellis", corner: "vine", frame: "oval", faith: "umum", style: "ornate",
    region: "Prancis · Lembah Loire",
  },
  "int-japanese-zen": {
    palette: { bg: "#FDF8F3", surface: "#FFFFFF", ink: "#3B2F2F", accent: "#B85172", accent2: "#DEB887", onAccent: "#FFFFFF", dark: false },
    fonts: f("Noto Serif JP", "Sacramento", "Quicksand"),
    motif: "sakura", pattern: "seigaiha", corner: "none", frame: "circle", faith: "umum", style: "modern",
    region: "Jepang",
  },
  "int-boho-moroccan": {
    palette: { bg: "#F7EADB", surface: "#FFF8F0", ink: "#4A2512", accent: "#9A4A28", accent2: "#C19A6B", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Parisienne", "Lora"),
    motif: "moroccan", pattern: "zellige", corner: "bracket", frame: "moroccan", faith: "umum", style: "ornate",
    region: "Maroko · Marrakesh",
  },
  "int-scandinavian": {
    palette: { bg: "#F7F6F3", surface: "#FFFFFF", ink: "#2E2E2E", accent: "#8E714C", accent2: "#C9C2B6", onAccent: "#FFFFFF", dark: false },
    fonts: f("Josefin Sans", "Sacramento", "Josefin Sans"),
    motif: "nordic", pattern: "none", corner: "none", frame: "rect", faith: "umum", style: "modern",
    region: "Skandinavia",
  },
  "int-indian-royalty": {
    palette: { bg: "#5B0A3A", surface: "#6E0F47", ink: "#FFE9F1", accent: "#FFC233", accent2: "#FF6A2B", onAccent: "#5B0A3A", dark: true },
    fonts: f("Cinzel Decorative", "Great Vibes", "Lora"),
    motif: "mandala", pattern: "paisley", corner: "vine", frame: "moroccan", faith: "umum", style: "ornate",
    region: "India · Rajasthan",
  },
  "int-korean-pastel": {
    palette: { bg: "#FFF4EC", surface: "#FFFFFF", ink: "#5A4560", accent: "#A8634B", accent2: "#E3CCE3", onAccent: "#FFFFFF", dark: false },
    fonts: f("Quicksand", "Dancing Script", "Quicksand"),
    motif: "korean", pattern: "dots", corner: "none", frame: "rounded", faith: "umum", style: "modern",
    region: "Korea Selatan",
  },
  "int-autumn-new-york": {
    palette: { bg: "#FBF1E3", surface: "#FFFFFF", ink: "#4A2614", accent: "#A84C18", accent2: "#D2691E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Allura", "Lora"),
    motif: "maple", pattern: "maple", corner: "vine", frame: "arch", faith: "umum", style: "ornate",
    region: "Amerika Serikat · New York",
  },
  "int-tuscan-vineyard": {
    palette: { bg: "#F7F2DC", surface: "#FFFDF2", ink: "#2F3A18", accent: "#556B2F", accent2: "#5B2A86", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Tangerine", "EB Garamond"),
    motif: "vineyard", pattern: "vine", corner: "vine", frame: "arch", faith: "umum", style: "ornate",
    region: "Italia · Toskana",
  },
  "int-english-garden": {
    palette: { bg: "#F5F3EC", surface: "#FFFFFF", ink: "#24301F", accent: "#4E6B3F", accent2: "#B5617A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Pinyon Script", "EB Garamond"),
    motif: "crest", pattern: "trellis", corner: "vine", frame: "arch", faith: "umum", style: "ornate",
    region: "Inggris · Cotswolds",
  },
  "int-greek-isles": {
    palette: { bg: "#F4F7FA", surface: "#FFFFFF", ink: "#1B2C40", accent: "#2B5C8F", accent2: "#C2A15E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Parisienne", "Lora"),
    motif: "pillars", pattern: "lattice", corner: "bracket", frame: "arch", faith: "umum", style: "ornate",
    region: "Yunani · Kepulauan Aegea",
  },
  "int-parisian-noir": {
    palette: { bg: "#121212", surface: "#1C1C1C", ink: "#F2EFEA", accent: "#D6C29A", accent2: "#B4A7A0", onAccent: "#121212", dark: true },
    fonts: f("Bodoni Moda", "Monsieur La Doulaise", "Montserrat"),
    motif: "fleur", pattern: "pinstripe", corner: "deco", frame: "rect", faith: "umum", style: "ornate",
    region: "Prancis · Paris",
  },
  "int-venetian-masquerade": {
    palette: { bg: "#220F14", surface: "#2F151C", ink: "#F5E9E4", accent: "#D9AF62", accent2: "#8E3B4E", onAccent: "#220F14", dark: true },
    fonts: f("Cinzel Decorative", "Great Vibes", "Cormorant Garamond"),
    motif: "filigree", pattern: "damask", corner: "deco", frame: "oval", faith: "umum", style: "ornate",
    region: "Italia · Venesia",
  },
  "int-arabian-nights": {
    palette: { bg: "#0E1A2B", surface: "#14243A", ink: "#EEF0F5", accent: "#D9B061", accent2: "#4E8FA6", onAccent: "#0E1A2B", dark: true },
    fonts: f("Amiri", "Pinyon Script", "EB Garamond"),
    motif: "moroccan", pattern: "zellige", corner: "bracket", frame: "moroccan", faith: "islam", style: "ornate",
    region: "Timur Tengah · seni arabesk",
  },
  "int-persian-garden": {
    palette: { bg: "#F3F1EA", surface: "#FFFFFF", ink: "#1E2D33", accent: "#1F6F78", accent2: "#B7853A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Great Vibes", "Lora"),
    motif: "moroccan", pattern: "paisley", corner: "vine", frame: "moroccan", faith: "umum", style: "ornate",
    region: "Iran · Isfahan",
  },
  "int-thai-silk": {
    palette: { bg: "#2A1630", surface: "#361D3D", ink: "#F5ECF3", accent: "#E0B24F", accent2: "#D477A6", onAccent: "#2A1630", dark: true },
    fonts: f("Cinzel", "Allura", "Lora"),
    motif: "lotus", pattern: "tumpal", corner: "bracket", frame: "pointed", faith: "umum", style: "ornate",
    region: "Thailand",
  },
  "int-celtic-highlands": {
    palette: { bg: "#F2F2EC", surface: "#FFFFFF", ink: "#1F2A24", accent: "#2F5A45", accent2: "#8C3B3B", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Tangerine", "EB Garamond"),
    motif: "celtic", pattern: "pinstripe", corner: "none", frame: "circle", faith: "umum", style: "ornate",
    region: "Skotlandia & Irlandia",
  },
  "int-swiss-alpine": {
    palette: { bg: "#F3F6F7", surface: "#FFFFFF", ink: "#1E2A30", accent: "#9E2B2B", accent2: "#5C7C8A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Josefin Sans", "Allura", "Josefin Sans"),
    motif: "nordic", pattern: "dots", corner: "none", frame: "rounded", faith: "umum", style: "modern",
    region: "Swiss · Pegunungan Alpen",
  },
  "int-havana-tropics": {
    palette: { bg: "#FBF5EC", surface: "#FFFFFF", ink: "#1F2B24", accent: "#1F6B4F", accent2: "#D9714A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Sacramento", "Montserrat"),
    motif: "monstera", pattern: "leaves", corner: "none", frame: "arch", faith: "umum", style: "modern",
    region: "Kuba · Havana",
  },
  "int-provence-lavender": {
    palette: { bg: "#F6F3F8", surface: "#FFFFFF", ink: "#2C2638", accent: "#5E4B8B", accent2: "#9BAE7A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Italiana", "Parisienne", "Cormorant Garamond"),
    motif: "lavender", pattern: "trellis", corner: "vine", frame: "arch", faith: "umum", style: "ornate",
    region: "Prancis · Provence",
  },
  "int-hanok-seoul": {
    palette: { bg: "#F7F3EC", surface: "#FFFFFF", ink: "#2A2522", accent: "#9C4A3C", accent2: "#3F6E78", onAccent: "#FFFFFF", dark: false },
    fonts: f("Noto Serif KR", "Sacramento", "Quicksand"),
    motif: "korean", pattern: "lattice", corner: "none", frame: "rect", faith: "umum", style: "modern",
    region: "Korea · Seoul",
  },
  "int-kyoto-momiji": {
    palette: { bg: "#1D1513", surface: "#29201C", ink: "#F3EAE2", accent: "#D96A3F", accent2: "#D9B26A", onAccent: "#1D1513", dark: true },
    fonts: f("Noto Serif JP", "Alex Brush", "Lora"),
    motif: "maple", pattern: "seigaiha", corner: "cloud", frame: "circle", faith: "umum", style: "ornate",
    region: "Jepang · Kyoto",
  },
  "int-cappadocia-dawn": {
    palette: { bg: "#FAF2EA", surface: "#FFFFFF", ink: "#33261F", accent: "#A2552F", accent2: "#6C8FB0", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Great Vibes", "Montserrat"),
    motif: "sunarch", pattern: "dots", corner: "none", frame: "arch", faith: "umum", style: "modern",
    region: "Turki · Kapadokia",
  },
  "int-delft-blue": {
    palette: { bg: "#F5F7FA", surface: "#FFFFFF", ink: "#1A2740", accent: "#1F4E8C", accent2: "#5B7DB8", onAccent: "#FFFFFF", dark: false },
    fonts: f("Playfair Display", "Parisienne", "Lora"),
    motif: "tulip", pattern: "delft", corner: "bracket", frame: "oval", faith: "umum", style: "ornate",
    region: "Belanda · Delft", salam: "",
  },
  "int-talavera-puebla": {
    palette: { bg: "#FBF7EF", surface: "#FFFFFF", ink: "#1E2A44", accent: "#1E4B9A", accent2: "#D58A2E", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Great Vibes", "Lora"),
    motif: "kembang", pattern: "talavera", corner: "none", frame: "arch", faith: "umum", style: "ornate",
    region: "Meksiko · Puebla", salam: "",
  },
  "int-iznik-tulip": {
    palette: { bg: "#F4F7F7", surface: "#FFFFFF", ink: "#16303A", accent: "#1D6F80", accent2: "#B23A3A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Pinyon Script", "EB Garamond"),
    motif: "tulip", pattern: "iznik", corner: "bracket", frame: "moroccan", faith: "umum", style: "ornate",
    region: "Turki · Iznik", salam: "",
  },
  "int-lisboa-azulejo": {
    palette: { bg: "#F3F6FA", surface: "#FFFFFF", ink: "#1C2A3E", accent: "#2A5B9A", accent2: "#C99A3A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Marcellus", "Dancing Script", "Lora"),
    motif: "sunarch", pattern: "azulejo", corner: "none", frame: "arch", faith: "umum", style: "modern",
    region: "Portugal · Lisboa", salam: "",
  },
  "int-hoian-lantern": {
    palette: { bg: "#1E1420", surface: "#291C2C", ink: "#F5EAE6", accent: "#E6B15A", accent2: "#E07A6E", onAccent: "#1E1420", dark: true },
    fonts: f("Playfair Display", "Alex Brush", "Lora"),
    motif: "lampion", pattern: "dots", corner: "cloud", frame: "circle", faith: "umum", style: "ornate",
    region: "Vietnam · Hội An", salam: "",
  },
  "int-andalusia-patio": {
    palette: { bg: "#FAF3EA", surface: "#FFFFFF", ink: "#2E2018", accent: "#A2452A", accent2: "#2F6E6A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cormorant Garamond", "Great Vibes", "Lora"),
    motif: "moroccan", pattern: "zellige", corner: "none", frame: "moroccan", faith: "umum", style: "ornate",
    region: "Spanyol · Sevilla & Córdoba", salam: "",
  },
  "int-rosemaling-folk": {
    palette: { bg: "#F6F2EA", surface: "#FFFFFF", ink: "#23283A", accent: "#2E4A7A", accent2: "#B8463A", onAccent: "#FFFFFF", dark: false },
    fonts: f("Cinzel", "Tangerine", "EB Garamond"),
    motif: "filigree", pattern: "vine", corner: "vine", frame: "oval", faith: "umum", style: "ornate",
    region: "Norwegia · seni rosemaling", salam: "",
  },
  "int-shanghai-1930": {
    palette: { bg: "#141414", surface: "#1E1E1E", ink: "#F1ECE4", accent: "#D4AE6A", accent2: "#C9554F", onAccent: "#141414", dark: true },
    fonts: f("Bodoni Moda", "Pinyon Script", "Montserrat"),
    motif: "deco", pattern: "deco", corner: "deco", frame: "deco", faith: "umum", style: "ornate",
    region: "Tiongkok · Shanghai 1930-an", salam: "",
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
    "Noto Serif KR": "wght@400;600",
    Amiri: "ital,wght@0,400;0,700;1,400",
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
