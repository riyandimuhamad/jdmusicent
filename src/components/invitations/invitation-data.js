/**
 * Normalises client data (from Supabase) or demo data into one shape the
 * invitation template can rely on.
 */

import { resolvePortraitFrameId } from "@/data/invitation-packages";

const MONTHS = {
  januari: 0, februari: 1, maret: 2, april: 3, mei: 4, juni: 5,
  juli: 6, agustus: 7, september: 8, oktober: 9, november: 10, desember: 11,
};

const DEMO_PHOTOS = {
  groom: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop",
  bride: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=600&auto=format&fit=crop",
  gallery: [
    "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=900&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=900&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=900&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?q=80&w=900&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=900&auto=format&fit=crop",
  ],
};

const DEMO_WISH_ROWS = [
  ["d1", "Rina & Keluarga", "hadir", "Selamat menempuh hidup baru! Semoga menjadi keluarga yang bahagia, penuh cinta, dan selalu diberkahi.", 3],
  ["d2", "Dimas Prasetyo", "hadir", "Bahagia selalu untuk kalian berdua. Sampai jumpa di hari bahagia!", 26],
  ["d3", "Tante Sri", "tidak", "Mohon maaf belum bisa hadir. Doa terbaik untuk kalian.", 74],
];

/** Sample wishes for theme demos, dated relative to now. */
export function demoWishes() {
  const now = Date.now();
  return DEMO_WISH_ROWS.map(([id, name, status, message, hoursAgo]) => ({
    id, name, status, message, created_at: new Date(now - hoursAgo * 3600000).toISOString(),
  }));
}

const firstName = (full = "") =>
  full
    .replace(/^(Raden|R\.|Ir\.|Dr\.|H\.|Hj\.|drg\.|dr\.)\s+/i, "")
    .split(/\s+/)[0] || full;

/** "Sabtu, 19 Juni 2027" + "11.00 WIB" -> Date (WIB). */
/** UTC offset for the Indonesian time zone written in a time string. */
function zoneOffset(timeStr) {
  const t = String(timeStr || "").toUpperCase();
  if (/\bWITA\b/.test(t)) return "+08:00";
  if (/\bWIT\b/.test(t)) return "+09:00";
  return "+07:00";
}

/**
 * "Sabtu, 19 Juni 2027" + "11.00 – 14.00 WITA" -> Date of the start time.
 * Pass { end: true } to get the end of a time range instead.
 */
export function parseIndoDate(dateStr, timeStr, { end = false } = {}) {
  if (!dateStr) return null;
  let y, mo, d;
  const m = String(dateStr).toLowerCase().match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
  const iso = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m && MONTHS[m[2]] !== undefined) [y, mo, d] = [m[3], MONTHS[m[2]] + 1, Number(m[1])];
  else if (iso) [y, mo, d] = [iso[1], Number(iso[2]), Number(iso[3])];
  else {
    const fallback = new Date(dateStr);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  const times = [...String(timeStr || "").matchAll(/(\d{1,2})[.:](\d{2})/g)];
  const pick = end ? times[1] : times[0];
  if (end && !pick) return null;
  const hh = pick ? Number(pick[1]) : 8;
  const mm = pick ? Number(pick[2]) : 0;
  const p2 = (n) => String(n).padStart(2, "0");
  return new Date(`${y}-${p2(mo)}-${p2(d)}T${p2(hh)}:${p2(mm)}:00${zoneOffset(timeStr)}`);
}

/** Google Calendar "add event" link for an event block. */
export function calendarLink(title, ev) {
  const start = parseIndoDate(ev.date, ev.time);
  if (!start) return null;
  const stated = parseIndoDate(ev.date, ev.time, { end: true });
  const end = stated && stated > start ? stated : new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: [ev.venue, ev.address].filter(Boolean).join(", "),
    ctz: /\bWITA\b/i.test(ev.time || "") ? "Asia/Makassar" : /\bWIT\b/i.test(ev.time || "") ? "Asia/Jayapura" : "Asia/Jakarta",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function mapLink(ev) {
  if (ev.mapUrl) return ev.mapUrl;
  const q = [ev.venue, ev.address].filter(Boolean).join(", ");
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
}

const DEMO_CEREMONY_VENUE = {
  islam: ["Masjid Raya Al-Ikhlas", "Jl. Merdeka No. 12, Bandung"],
  kristen: ["Gereja Santo Petrus", "Jl. Merdeka No. 14, Bandung"],
  hindu: ["Pura Agung Jagatnatha", "Jl. Surapati No. 7, Denpasar"],
  tionghoa: ["Vihara & Gedung Harmoni", "Jl. Kelenteng No. 9, Bandung"],
  umum: ["The Garden Hall", "Jl. Dago No. 21, Bandung"],
};

/** Original instrumental made for the demos (public/audio), free of third-party rights. */
const DEMO_MUSIC = "/audio/demo-wedding.mp3";

/** Streaming-page links (YouTube, Spotify, ...) cannot be played by an <audio> element. */
function playableAudio(url) {
  if (!url || /youtu\.?be|spotify|soundcloud|music\.apple|joox|deezer/i.test(url)) return "";
  return url;
}

const DEMO_STORY = [
  { date: "2019", title: "Pertama bertemu", text: "Berkenalan di sebuah acara kampus, berawal dari obrolan singkat tentang buku." },
  { date: "2023", title: "Mengenal lebih dekat", text: "Saling menguatkan melewati banyak musim, dan mantap melangkah bersama." },
  { date: "2026", title: "Lamaran", text: "Dua keluarga bertemu dan merestui niat baik kami." },
];

/** YouTube watch/short links to a privacy-friendly embed URL, or "" for anything else. */
export function youtubeEmbed(url) {
  if (!url) return "";
  const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0` : "";
}

/**
 * Normalised invitation data. `pkg` (from invitation-packages.js) trims the content
 * to what the package includes, so demos show each package honestly.
 */
export function buildInvitation(client, faith = "islam", pkg = null) {
  const demo = !client;
  const c = client || {};
  const groom = c.groom || "Raden Arya Wiratama";
  const bride = c.bride || "Nadia Kirana Putri";
  const groomNick = c.groomNick || firstName(groom);
  const brideNick = c.brideNick || firstName(bride);

  const akad = {
    date: c.akad?.date || "Sabtu, 19 Juni 2027",
    time: c.akad?.time || "08.00 – 10.00 WIB",
    venue: c.akad?.venue || (demo ? (DEMO_CEREMONY_VENUE[faith] || DEMO_CEREMONY_VENUE.umum)[0] : c.resepsi?.venue || ""),
    address: c.akad?.address || (demo ? (DEMO_CEREMONY_VENUE[faith] || DEMO_CEREMONY_VENUE.umum)[1] : c.resepsi?.address || ""),
    mapUrl: c.akad?.mapUrl || (demo ? "" : c.resepsi?.mapUrl || ""),
  };
  const resepsi = {
    date: c.resepsi?.date || "Sabtu, 19 Juni 2027",
    time: c.resepsi?.time || "11.00 – 14.00 WIB",
    venue: c.resepsi?.venue || "Ballroom Hotel Harmoni",
    address: c.resepsi?.address || "Jl. Asia Afrika No. 88, Bandung",
    mapUrl: c.resepsi?.mapUrl || "",
  };

  const features = pkg?.features || {};
  const limits = pkg?.limits || { photos: 30, accounts: 5, storyItems: 10 };
  const gallery = (c.assets?.gallery || []).filter(Boolean);
  const gifts = [];
  if (c.gift?.account) gifts.push({ bank: c.gift.bank || "Bank", account: c.gift.account, name: c.gift.name || groom });
  if (Array.isArray(c.gifts)) gifts.push(...c.gifts.filter((g) => g?.account));
  if (demo) {
    gifts.push({ bank: "BCA", account: "1234567890", name: "Arya Wiratama" });
    gifts.push({ bank: "Mandiri", account: "1310009876543", name: "Nadia Kirana Putri" });
  }

  const story = (demo ? DEMO_STORY : Array.isArray(c.story) ? c.story : []).filter((x) => x?.title || x?.text);
  const qris = c.gift?.qris || "";

  const mainDate = parseIndoDate(akad.date, akad.time) || parseIndoDate(resepsi.date, resepsi.time);

  return {
    demo,
    groom,
    bride,
    groomNick,
    brideNick,
    initials: `${groomNick[0] || "A"}${brideNick[0] || "B"}`.toUpperCase(),
    parentsGroom: c.parentsGroom || (faith === "islam" ? "Bapak H. Suryadi & Ibu Hj. Ratna Sari" : "Bapak Suryadi & Ibu Ratna Sari"),
    parentsBride: c.parentsBride || "Bapak Ir. Hendra Gunawan & Ibu Lestari",
    groomOrder: c.groomOrder || "Putra",
    brideOrder: c.brideOrder || "Putri",
    dateLabel: c.dateStr || (mainDate ? formatLongDate(mainDate) : akad.date),
    mainDate,
    akad,
    resepsi,
    photos: {
      groom: c.assets?.photoGroom || (demo ? DEMO_PHOTOS.groom : null),
      bride: c.assets?.photoBride || (demo ? DEMO_PHOTOS.bride : null),
    },
    portraitFrame: resolvePortraitFrameId(c.assets?.portraitFrame, pkg?.id || "luxury"),
    frameTier: pkg?.frameTier || "simple",
    gallery: (gallery.length ? gallery : demo ? DEMO_PHOTOS.gallery : []).slice(0, limits.photos),
    gifts: gifts.slice(0, limits.accounts),
    giftAddress: pkg && !features.giftAddress ? "" : c.gift?.address || (demo && features.giftAddress ? "Jl. Merdeka No. 12, Bandung 40111" : ""),
    qris: pkg && !features.qris ? "" : qris,
    story: pkg && !features.story ? [] : story.slice(0, limits.storyItems),
    video: pkg && !features.video ? "" : youtubeEmbed(c.assets?.videoUrl),
    livestream:
      pkg && !features.livestream
        ? null
        : c.livestream?.url
          ? { url: c.livestream.url, label: c.livestream.label || "Tonton siaran langsung" }
          : null,
    sessions: Boolean(features.sessions),
    music: {
      url: playableAudio(c.assets?.bgmUrl) || (demo ? DEMO_MUSIC : ""),
      title: c.assets?.bgmTitle || "",
      start: Number(c.assets?.bgmStart) || 0,
    },
    quote: c.quote?.text ? c.quote : null,
    faith: c.religion || null,
  };
}

export function formatLongDate(d) {
  return d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
}

export function formatShortDate(d) {
  if (!d) return "";
  const p = d.toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Jakarta" });
  return p.replace(/\//g, " . ");
}
