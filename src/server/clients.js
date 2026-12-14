import "server-only";
import { db } from "./db";
import { HttpError } from "./http";
import { faithOrEmpty, httpUrl, imageSrc, isoDate, str, themeExists } from "./validate";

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
  if (body.akad) out.akad = pick(body.akad, EVENT);
  if (body.resepsi) out.resepsi = pick(body.resepsi, EVENT);
  if (body.gift) out.gift = pick(body.gift, GIFT);
  if (body.assets) {
    out.assets = pick(body.assets, {
      gallery: (v) => (Array.isArray(v) ? v.slice(0, 30).map(img).filter(Boolean) : []),
      photoGroom: img,
      photoBride: img,
      bgmTitle: text(120),
      bgmUrl: (v) => httpUrl(v),
      bgmRef: (v) => httpUrl(v),
      bgmStart: text(10),
      driveLink: (v) => httpUrl(v),
    });
  }
  return out;
}

/** Merges a cleaned patch into the stored client, one level deep for the nested objects. */
export function mergeClient(existing, patch) {
  const out = { ...patch };
  for (const key of ["akad", "resepsi", "gift", "assets"]) {
    if (patch[key]) out[key] = { ...(existing?.[key] || {}), ...patch[key] };
  }
  return out;
}

const PUBLIC_KEYS = [
  "id", "status", "themeId", "religion", "groom", "bride", "groomNick", "brideNick", "groomOrder", "brideOrder",
  "short", "parentsGroom", "parentsBride", "dateStr", "eventDateISO", "quote", "akad", "resepsi", "gift", "gifts",
];

/** What any guest's browser receives: no PIN, no contact details, no internal notes. */
export function publicInvitation(c) {
  const out = {};
  for (const k of PUBLIC_KEYS) if (c[k] !== undefined) out[k] = c[k];
  const a = c.assets || {};
  out.assets = {
    gallery: a.gallery || [],
    photoGroom: a.photoGroom,
    photoBride: a.photoBride,
    bgmTitle: a.bgmTitle,
    bgmUrl: a.bgmUrl,
    bgmStart: a.bgmStart,
  };
  return out;
}

/** The couple's own view in the portal: everything except the PIN. */
export function portalClient(c) {
  const { pin: _pin, ...rest } = c;
  return rest;
}

export function publicWish(g) {
  return { id: g.id, name: g.name, status: g.status, message: g.message, created_at: g.created_at };
}

/** The client behind a public invitation link, or a 404 when it is unknown or not live. */
export async function activeClient(slug) {
  
  const client = typeof slug === "string" && slug.length <= 80 ? await db().getClient(slug) : null;
  if (!client || client.status === "Nonaktif" || client.status === "Diarsipkan") {
    throw new HttpError(404, "Undangan tidak ditemukan.");
  }
  return client;
}
