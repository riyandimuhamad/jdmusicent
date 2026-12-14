import "server-only";

/**
 * Fixed-window limiter kept in memory. It protects a single server instance;
 * on serverless hosting each instance counts on its own, so treat it as a brake,
 * not a guarantee.
 */
const buckets = globalThis.__jdRateLimit || (globalThis.__jdRateLimit = new Map());

export function rateLimit(key, limit, windowMs) {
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

export function resetLimit(key) {
  buckets.delete(key);
}

export function clientIp(request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : request.headers.get("x-real-ip") || "local").trim();
}
