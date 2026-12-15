import { ADMIN_COOKIE, ADMIN_TTL, cookieOptions, signToken } from "@/lib/auth-token";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { hashPassword, verifyPassword } from "@/server/password";
import { clientIp, rateLimit, resetLimit } from "@/server/rate-limit";
import { str } from "@/server/validate";

const GENERIC = "Username atau password salah.";

export const POST = handler(async (request) => {
  const body = await readJson(request, 4000);
  const username = str(body.username, 60);
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (!username || !password) throw new HttpError(400, "Isi username dan password.");

  const ip = clientIp(request);
  const perAccount = `login:${username.toLowerCase()}`;
  for (const [key, limit] of [[`login-ip:${ip}`, 20], [perAccount, 8]]) {
    const r = await rateLimit(key, limit, 15 * 60 * 1000);
    if (!r.ok) throw new HttpError(429, "Terlalu banyak percobaan masuk. Coba lagi beberapa menit lagi.", { retryAfter: r.retryAfter });
  }

  const admin = await db().findAdmin(username);
  const { ok, needsRehash } = await verifyPassword(password, admin?.password);
  if (!admin || !ok) throw new HttpError(401, GENERIC);

  // Rows from before this change hold plain-text passwords: replace with a hash on first login.
  if (needsRehash) await db().updateAdmin(admin.username, { password: await hashPassword(password) });
  await resetLimit(perAccount);

  const user = { username: admin.username, name: admin.name, role: admin.role };
  const token = await signToken({ typ: "admin", sub: admin.username }, ADMIN_TTL);
  const res = json({ user });
  res.cookies.set(ADMIN_COOKIE, token, cookieOptions(ADMIN_TTL));
  return res;
});
