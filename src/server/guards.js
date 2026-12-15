import "server-only";
import { ADMIN_COOKIE, PORTAL_COOKIE, verifyToken } from "@/lib/auth-token";
import { db } from "./db";
import { HttpError } from "./http";
import { rateLimit } from "./rate-limit";

/**
 * Every admin API call re-reads the account, so a deleted admin or a changed role
 * takes effect immediately instead of when the cookie expires.
 */
export async function requireAdmin(request, { superadmin = false } = {}) {
  const payload = await verifyToken(request.cookies.get(ADMIN_COOKIE)?.value, "admin");
  if (!payload?.sub) throw new HttpError(401, "Sesi berakhir. Silakan masuk lagi.");
  const admin = await db().findAdmin(payload.sub);
  if (!admin) throw new HttpError(401, "Sesi berakhir. Silakan masuk lagi.");
  if (superadmin && admin.role !== "superadmin") throw new HttpError(403, "Hanya Super Admin yang boleh melakukan ini.");
  return { username: admin.username, name: admin.name, role: admin.role };
}

export async function hasPortalSession(request, slug) {
  const payload = await verifyToken(request.cookies.get(PORTAL_COOKIE)?.value, "portal");
  return Boolean(payload && payload.sub === slug);
}

export async function requirePortal(request, slug) {
  if (!(await hasPortalSession(request, slug))) throw new HttpError(401, "Masukkan PIN untuk membuka portal.");
}

export async function limitOrThrow(key, limit, windowMs, message = "Terlalu banyak percobaan. Coba lagi nanti.") {
  const r = await rateLimit(key, limit, windowMs);
  if (!r.ok) throw new HttpError(429, message, { retryAfter: r.retryAfter });
}
