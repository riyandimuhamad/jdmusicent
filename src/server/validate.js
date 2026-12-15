import "server-only";
import themesData from "@/data/themes.json";
import { FAITH_COPY } from "@/data/theme-designs";
import { HttpError } from "./http";

export const CLIENT_STATUSES = ["Aktif", "Nonaktif", "Diarsipkan"];
export const BOOKING_STATUSES = ["Menunggu Konfirmasi", "Dikonfirmasi", "Ditolak"];
export const ROLES = ["admin", "superadmin"];
export const WA_REGEX = /^(08|62|\+62)[0-9]{8,13}$/;

/** Trimmed string capped at max characters; anything else becomes "". */
export function str(v, max = 200) {
  if (v == null) return "";
  if (typeof v !== "string" && typeof v !== "number") return "";
  return String(v).trim().slice(0, max);
}

export function required(v, max, message) {
  const s = str(v, max);
  if (!s) throw new HttpError(400, message);
  return s;
}

export function isoDate(v) {
  const s = str(v, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) ? s : "";
}

/** Only http(s) links: blocks javascript: and data: URLs from ending up in an href. */
export function httpUrl(v, max = 600) {
  const s = str(v, max);
  if (!s) return "";
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
}

/** Gallery entries: http(s) links, or (admin only) inline JPEG/PNG/WebP data the admin form produces. */
export function imageSrc(v, { allowData = false } = {}) {
  if (allowData && typeof v === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 1_500_000) {
    return v;
  }
  // Photos uploaded while running locally without Supabase (see db.js); never accepted in production.
  if (process.env.NODE_ENV !== "production" && typeof v === "string" && /^\/api\/dev-files\/[A-Za-z0-9._/-]{1,200}$/.test(v)) {
    return v;
  }
  return httpUrl(v, 1000);
}

/** Background music: an http(s) link, or (local dev only) a file served by /api/dev-files. */
export function audioSrc(v) {
  if (process.env.NODE_ENV !== "production" && typeof v === "string" && /^\/api\/dev-files\/[A-Za-z0-9._/-]{1,200}$/.test(v)) {
    return v;
  }
  return httpUrl(v, 1000);
}

export const themeExists = (id) => themesData.some((t) => t.id === id);
export const faithOrEmpty = (v) => (Object.prototype.hasOwnProperty.call(FAITH_COPY, v) ? v : "");

export function slugify(s) {
  return str(s, 60)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}
