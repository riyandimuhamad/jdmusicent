import { PORTAL_COOKIE, cookieOptions } from "@/lib/auth-token";
import { handler, json } from "@/server/http";

export const POST = handler(async () => {
  const res = json({ ok: true });
  res.cookies.set(PORTAL_COOKIE, "", cookieOptions(0));
  return res;
});
