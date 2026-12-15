import { PORTAL_COOKIE, PORTAL_TTL, cookieOptions, signToken } from "@/lib/auth-token";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { safeEqual } from "@/server/password";
import { clientIp, rateLimit, resetLimit } from "@/server/rate-limit";

export const POST = handler(async (request, ctx) => {
  const { slug } = await ctx.params;
  const body = await readJson(request, 1000);
  const pin = String(body.pin ?? "").replace(/\D/g, "").slice(0, 12);

  // Per guest and per invitation, so a 6-digit PIN cannot be guessed by brute force.
  const perIp = `pin:${clientIp(request)}:${slug}`;
  for (const [key, limit, ms] of [[perIp, 5, 15 * 60 * 1000], [`pin-all:${slug}`, 30, 60 * 60 * 1000]]) {
    const r = await rateLimit(key, limit, ms);
    if (!r.ok) throw new HttpError(429, "Terlalu banyak percobaan PIN. Coba lagi nanti.", { retryAfter: r.retryAfter });
  }

  const client = typeof slug === "string" && slug.length <= 80 ? await db().getClient(slug) : null;
  const ok = Boolean(client?.pin) && safeEqual(pin, String(client.pin).trim());
  if (!client || client.status === "Nonaktif" || client.status === "Diarsipkan" || !ok) {
    throw new HttpError(401, "PIN yang Anda masukkan salah.");
  }
  await resetLimit(perIp);
  const res = json({ ok: true });
  res.cookies.set(PORTAL_COOKIE, await signToken({ typ: "portal", sub: slug }, PORTAL_TTL), cookieOptions(PORTAL_TTL));
  return res;
});
