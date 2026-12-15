import "server-only";
import { db } from "./db";
import { HttpError } from "./http";
import themesData from "@/data/themes.json";
import {
  clientPackageId,
  getPackage,
  isFrameAllowedForPackage,
  isPackageId,
  isPortraitFrameId,
} from "@/data/invitation-packages";
import { audioSrc, faithOrEmpty, httpUrl, imageSrc, isoDate, str, themeExists } from "./validate";

/** Copies only the keys present in `src`, each through its cleaner, so partial updates never wipe fields. */
function pick(src, spec) {
  const out = {};
  if (!src || typeof src !== "object") return out;
  for (const [key, clean] of Object.entries(spec)) {
    if (Object.prototype.hasOwnProperty.call(src, key)) out[key] = clean(src[key]);
  }
  return out;
}

const text = (max) => (v) => str(v, max);
const EVENT = { date: text(60), time: text(40), venue: text(160), address: text(300), mapUrl: (v) => httpUrl(v) };
const GIFT = { bank: text(60), account: text(40), name: text(120), address: text(300) };
const ACCOUNT = { bank: text(60), account: text(40), name: text(120) };
const STORY = { date: text(40), title: text(80), text: text(500) };

/**
 * Cleans the client fields the admin form, the portal and the public order form may write.
 * Admin uploads arrive as inline images; everyone else must use uploaded (http) URLs.
 */
export function cleanClientFields(body, { allowData = false } = {}) {
  const img = (v) => imageSrc(v, { allowData });
  const out = pick(body, {
    groom: text(120),
    bride: text(120),
    groomNick: text(40),
    brideNick: text(40),
    short: text(80),
    parentsGroom: text(200),
    parentsBride: text(200),
    groomOrder: text(60),
    brideOrder: text(60),
    dateStr: text(80),
    eventDateISO: (v) => isoDate(v) || null,
  });
  if ("religion" in body) {
    const f = faithOrEmpty(body.religion);
    if (f) out.religion = f;
  }
  if ("themeId" in body) {
    if (!themeExists(body.themeId)) throw new HttpError(400, "Tema tidak dikenal.");
    out.themeId = body.themeId;
  }
  if ("tier" in body) {
    if (!isPackageId(body.tier)) throw new HttpError(400, "Paket undangan tidak dikenal.");
    out.tier = body.tier;
  }
  if (Array.isArray(body.gifts)) out.gifts = body.gifts.slice(0, 5).map((g) => pick(g, ACCOUNT)).filter((g) => g.account);
  if (Array.isArray(body.story)) {
    out.story = body.story.slice(0, 10).map((x) => pick(x, STORY)).filter((x) => x.title || x.text);
  }
  if (body.livestream && typeof body.livestream === "object") {
    out.livestream = { url: httpUrl(body.livestream.url), label: str(body.livestream.label, 60) };
  }
  if (body.akad) out.akad = pick(body.akad, EVENT);
  if (body.resepsi) out.resepsi = pick(body.resepsi, EVENT);
  if (body.gift) {
    out.gift = pick(body.gift, GIFT);
    if ("qris" in body.gift) out.gift.qris = img(body.gift.qris);
  }
  if (body.assets) {
    out.assets = pick(body.assets, {
      gallery: (v) => (Array.isArray(v) ? v.slice(0, 30).map(img).filter(Boolean) : []),
      photoGroom: img,
      photoBride: img,
      portraitFrame: (v) => (isPortraitFrameId(v) ? v : "auto"),
      bgmTitle: text(120),
      bgmUrl: audioSrc,
      bgmRef: (v) => httpUrl(v),
      bgmStart: text(10),
      driveLink: (v) => httpUrl(v),
      videoUrl: (v) => youtubeUrl(v),
    });
  }
  return out;
}

/** Only YouTube links: the invitation embeds them through youtube-nocookie.com. */
function youtubeUrl(v) {
  const url = httpUrl(v);
  return /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i.test(url) ? url : "";
}

/**
 * Trims a merged client to what its package includes. Runs on every write, so the
 * limits hold no matter which form (admin, portal, public order) sent the data.
 */
export function applyPackageLimits(client) {
  const pkg = getPackage(clientPackageId(client, themesData));
  const { limits, features } = pkg;
  const out = { ...client };
  if (out.assets?.gallery) out.assets = { ...out.assets, gallery: out.assets.gallery.slice(0, limits.photos) };
  if (out.assets?.portraitFrame && !isFrameAllowedForPackage(out.assets.portraitFrame, pkg.id)) {
    out.assets = { ...out.assets, portraitFrame: "auto" };
  }
  const extraAccounts = Math.max(0, limits.accounts - (out.gift?.account ? 1 : 0));
  if (Array.isArray(out.gifts)) out.gifts = out.gifts.slice(0, extraAccounts);
  if (out.gift) {
    out.gift = { ...out.gift };
    if (!features.qris) delete out.gift.qris;
    if (!features.giftAddress) delete out.gift.address;
  }
  if (Array.isArray(out.story)) out.story = features.story ? out.story.slice(0, limits.storyItems) : [];
  if (!features.video && out.assets?.videoUrl) out.assets = { ...out.assets, videoUrl: "" };
  if (!features.livestream && out.livestream?.url) out.livestream = {};
  return out;
}

/** First day after the package's active period, counted from today. */
export function activeUntilFrom(client, from = new Date()) {
  const d = new Date(from);
  d.setMonth(d.getMonth() + getPackage(clientPackageId(client, themesData)).activeMonths);
  return d.toISOString().slice(0, 10);
}

/** Merges a cleaned patch into the stored client, one level deep for the nested objects. */
export function mergeClient(existing, patch) {
  const out = { ...patch };
  for (const key of ["akad", "resepsi", "gift", "assets"]) {
    if (patch[key]) out[key] = { ...(existing?.[key] || {}), ...patch[key] };
  }
  return out;
}

const LIMITED_KEYS = ["assets", "gift", "gifts", "story", "livestream"];

/**
 * The patch to store for an existing (or new) client: merged, then trimmed to the
 * client's package. When the package changes, already stored extras are trimmed too.
 */
export function finalizeClientPatch(existing, patch) {
  const merged = mergeClient(existing, patch);
  const limited = applyPackageLimits({ ...(existing || {}), ...merged });
  const out = { ...merged };
  for (const key of LIMITED_KEYS) {
    if (key in merged || ("tier" in merged && limited[key] !== undefined)) out[key] = limited[key];
  }
  return out;
}

const PUBLIC_KEYS = [
  "id", "status", "themeId", "religion", "groom", "bride", "groomNick", "brideNick", "groomOrder", "brideOrder",
  "short", "parentsGroom", "parentsBride", "dateStr", "eventDateISO", "quote", "akad", "resepsi", "gift", "gifts",
  "story", "livestream",
];

/** What any guest's browser receives: no PIN, no contact details, no internal notes. */
export function publicInvitation(c) {
  const limited = applyPackageLimits(c);
  const out = { tier: clientPackageId(c, themesData) };
  for (const k of PUBLIC_KEYS) if (limited[k] !== undefined) out[k] = limited[k];
  const a = limited.assets || {};
  out.assets = {
    gallery: a.gallery || [],
    photoGroom: a.photoGroom,
    photoBride: a.photoBride,
    portraitFrame: a.portraitFrame || "auto",
    bgmTitle: a.bgmTitle,
    bgmUrl: a.bgmUrl,
    bgmStart: a.bgmStart,
    videoUrl: a.videoUrl,
  };
  return out;
}

/** The couple's own view in the portal: everything except the PIN. */
export function portalClient(c) {
  const { pin: _pin, ...rest } = c;
  return { ...rest, tier: clientPackageId(c, themesData) };
}

export function publicWish(g) {
  return { id: g.id, name: g.name, status: g.status, message: g.message, created_at: g.created_at };
}

/** The client behind a public invitation link, or a 404 when it is unknown or not live. */
export function isExpired(client, today = new Date().toISOString().slice(0, 10)) {
  return Boolean(client.activeUntil) && client.activeUntil < today;
}

export async function activeClient(slug) {
  const client = typeof slug === "string" && slug.length <= 80 ? await db().getClient(slug) : null;
  if (!client || client.status === "Nonaktif" || client.status === "Diarsipkan") {
    throw new HttpError(404, "Undangan tidak ditemukan.");
  }
  if (isExpired(client)) throw new HttpError(410, "Masa aktif undangan ini sudah berakhir.");
  return client;
}
