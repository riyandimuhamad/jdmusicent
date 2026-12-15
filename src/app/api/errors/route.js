import { captureError } from "@/server/errors";
import { handler } from "@/server/http";
import { clientIp, rateLimit } from "@/server/rate-limit";

/** Error reports from visitors' browsers. Same-origin only (handler), small, and rate limited. */
export const POST = handler(async (request) => {
  const done = () => new Response(null, { status: 204 });
  if (!(await rateLimit(`clienterr:${clientIp(request)}`, 20, 10 * 60 * 1000)).ok) return done();
  let b = {};
  try {
    b = JSON.parse((await request.text()).slice(0, 8000) || "{}");
  } catch {
    return done();
  }
  if (!b.message) return done();
  await captureError({ source: "client", message: String(b.message), stack: String(b.stack || ""), path: String(b.path || ""), digest: b.digest });
  return done();
});
