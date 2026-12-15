import "server-only";
import { createHash, createHmac } from "node:crypto";
import { getSecret } from "@/lib/auth-token";
import { db } from "./db";

/**
 * Privacy-friendly analytics: no cookies, no IP stored. A visitor is a hash of
 * (daily salt, IP, user agent); the salt changes every day, so the same person cannot
 * be followed from one day to the next and the hash cannot be turned back into an IP.
 */
export const EVENTS = ["pageview", "booking", "order", "rsvp", "invoice_paid"];
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|headless|lighthouse|curl|wget|python|node-fetch|axios/i;
const PRIVATE_PATHS = /^\/(admin|client-portal|api|invoice|_next)(\/|$)/;

const today = () => new Date().toISOString().slice(0, 10);

export function isBot(ua) {
  return !ua || BOT.test(ua);
}

export function deviceOf(ua = "") {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "desktop";
}

export function visitorHash(ip, ua) {
  const salt = createHmac("sha256", Buffer.from(getSecret())).update(`visitor:${today()}`).digest();
  return createHash("sha256").update(salt).update(String(ip)).update("|").update(String(ua)).digest("base64url").slice(0, 16);
}

/** Path without query/hash, at most 200 chars; null for pages we never count. */
export function cleanPath(p) {
  const path = String(p || "/").split(/[?#]/)[0].slice(0, 200) || "/";
  if (!path.startsWith("/") || PRIVATE_PATHS.test(path)) return null;
  return path.replace(/\/+$/, "") || "/";
}

/** Referrer reduced to its host; our own host and garbage are dropped. */
export function refHost(ref, ownHost) {
  try {
    const h = new URL(ref).hostname.replace(/^www\./, "");
    return h && h !== String(ownHost || "").replace(/:\d+$/, "").replace(/^www\./, "") ? h.slice(0, 100) : null;
  } catch {
    return null;
  }
}

export function clientOf(path) {
  const m = /^\/invite-wedding\/([a-z0-9-]{1,80})$/.exec(path || "");
  return m ? m[1] : null;
}

/** Server-side conversions (booking, order, rsvp...). Never throws. */
export async function trackServer(event, path, extra = {}) {
  try {
    await db().insertEvent({ event, path, ...extra });
  } catch (e) {
    console.warn("[jd] analitik gagal dicatat:", e?.message || e);
  }
}

/* ----------------------------------------------------------- reporting */

function dayKey(iso) {
  // Days in WIB (UTC+7), the business's time zone.
  return new Date(new Date(iso).getTime() + 7 * 3600_000).toISOString().slice(0, 10);
}

const top = (map, n = 8) =>
  [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([key, count]) => ({ key, count }));

export async function report(days) {
  const now = Date.now();
  const since = new Date(now - days * 86400_000);
  const prevSince = new Date(now - 2 * days * 86400_000);
  const rows = await db().listEvents(prevSince.toISOString());

  const daily = new Map();
  for (let i = days - 1; i >= 0; i--) daily.set(dayKey(new Date(now - i * 86400_000).toISOString()), { views: 0, visitors: new Set(), bookings: 0, orders: 0 });

  const totals = { views: 0, visitors: 0, bookings: 0, orders: 0, rsvps: 0 };
  const prev = { views: 0, visitors: new Set(), bookings: 0, orders: 0 };
  const pages = new Map();
  const refs = new Map();
  const devices = new Map();
  const invites = new Map();

  for (const r of rows) {
    const t = new Date(r.created_at).getTime();
    const current = t >= since.getTime();
    if (!current) {
      if (r.event === "pageview") {
        prev.views++;
        prev.visitors.add(`${dayKey(r.created_at)}:${r.visitor}`);
      } else if (r.event === "booking") prev.bookings++;
      else if (r.event === "order") prev.orders++;
      continue;
    }
    const d = daily.get(dayKey(r.created_at));
    if (r.event === "pageview") {
      totals.views++;
      if (d) {
        d.views++;
        if (r.visitor) d.visitors.add(r.visitor);
      }
      const page = r.clientId ? "/invite-wedding/[undangan klien]" : r.path;
      pages.set(page, (pages.get(page) || 0) + 1);
      if (r.ref) refs.set(r.ref, (refs.get(r.ref) || 0) + 1);
      if (r.device) devices.set(r.device, (devices.get(r.device) || 0) + 1);
      if (r.clientId) invites.set(r.clientId, (invites.get(r.clientId) || 0) + 1);
    } else if (r.event === "booking") {
      totals.bookings++;
      if (d) d.bookings++;
    } else if (r.event === "order") {
      totals.orders++;
      if (d) d.orders++;
    } else if (r.event === "rsvp") totals.rsvps++;
  }

  const series = [...daily.entries()].map(([date, v]) => ({ date, views: v.views, visitors: v.visitors.size, bookings: v.bookings, orders: v.orders }));
  totals.visitors = series.reduce((n, d) => n + d.visitors, 0);

  return {
    days,
    totals,
    previous: { views: prev.views, visitors: prev.visitors.size, bookings: prev.bookings, orders: prev.orders },
    series,
    pages: top(pages),
    referrers: top(refs),
    devices: top(devices, 3),
    invitations: top(invites, 10),
  };
}
