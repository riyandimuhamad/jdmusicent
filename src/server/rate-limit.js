import "server-only";

/**
 * Fixed-window rate limiter.
 *
 * With UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN set, counts are kept in
 * Upstash Redis, so every server instance (serverless included) shares them.
 * Without them, or when Redis does not answer quickly, counts are kept in this
 * instance's memory: a brake rather than a guarantee, but the site keeps working.
 */
const buckets = globalThis.__jdRateLimit || (globalThis.__jdRateLimit = new Map());
const REDIS_URL = (process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/+$/, "");
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || "";
const PREFIX = "jd:rl:";
let warned = false;

function memoryLimit(key, limit, windowMs) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset <= now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset <= now) buckets.delete(k);
    return { ok: true, retryAfter: 0 };
  }
  b.count += 1;
  return b.count <= limit ? { ok: true, retryAfter: 0 } : { ok: false, retryAfter: Math.ceil((b.reset - now) / 1000) };
}

async function redis(commands) {
  const res = await fetch(`${REDIS_URL}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(800),
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  const out = await res.json();
  if (!Array.isArray(out) || out.some((r) => r?.error)) throw new Error("Upstash error");
  return out.map((r) => r.result);
}

function fallback(err) {
  if (!warned) {
    warned = true;
    console.warn("[jd] Rate limit Redis tidak bisa dihubungi, sementara memakai memori:", err?.message || err);
  }
}

export const usesRedis = () => Boolean(REDIS_URL && REDIS_TOKEN);

export async function rateLimit(key, limit, windowMs) {
  if (!usesRedis()) return memoryLimit(key, limit, windowMs);
  const k = PREFIX + key;
  try {
    // INCR, then start the window only on the first hit (NX), then read what is left of it.
    const [count, , ttl] = await redis([["INCR", k], ["PEXPIRE", k, String(windowMs), "NX"], ["PTTL", k]]);
    const n = Number(count);
    const left = Number(ttl) > 0 ? Number(ttl) : windowMs;
    return n <= limit ? { ok: true, retryAfter: 0 } : { ok: false, retryAfter: Math.ceil(left / 1000) };
  } catch (err) {
    fallback(err);
    return memoryLimit(key, limit, windowMs);
  }
}

export async function resetLimit(key) {
  buckets.delete(key);
  if (!usesRedis()) return;
  try {
    await redis([["DEL", PREFIX + key]]);
  } catch (err) {
    fallback(err);
  }
}

export function clientIp(request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : request.headers.get("x-real-ip") || "local").trim();
}
