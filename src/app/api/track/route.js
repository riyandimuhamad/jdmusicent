import { db } from "@/server/db";
import { handler } from "@/server/http";
import { cleanPath, clientOf, deviceOf, isBot, refHost, visitorHash } from "@/server/analytics";
import { clientIp, rateLimit } from "@/server/rate-limit";

/** Page view beacon from the public site. Always answers 204 so it never shows an error to visitors. */
export const POST = handler(async (request) => {
  const done = () => new Response(null, { status: 204 });
  const ua = request.headers.get("user-agent") || "";
  if (isBot(ua) || request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1") return done();

  let body = {};
  try {
    body = JSON.parse((await request.text()).slice(0, 2000) || "{}");
  } catch {
    return done();
  }
  const path = cleanPath(body.p);
  if (!path) return done();

  const ip = clientIp(request);
  if (!(await rateLimit(`track:${ip}`, 120, 10 * 60 * 1000)).ok) return done();

  try {
    await db().insertEvent({
      event: "pageview",
      path,
      ref: refHost(body.r, request.headers.get("host")),
      device: deviceOf(ua),
      clientId: clientOf(path),
      visitor: visitorHash(ip, ua),
    });
  } catch (e) {
    console.warn("[jd] analitik gagal dicatat:", e?.message || e);
  }
  return done();
});
