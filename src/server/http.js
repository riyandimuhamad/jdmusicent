import "server-only";
import { NextResponse } from "next/server";
import { DbUnavailableError } from "./db";

export class HttpError extends Error {
  constructor(status, message, extra) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export const json = (data, init) => NextResponse.json(data, init);
export const fail = (status, error, extra) => NextResponse.json({ error, ...extra }, { status });

/** Cross-site requests may not change anything: the Origin header must match this host. */
function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function readJson(request, maxBytes = 100_000) {
  const text = await request.text();
  if (text.length > maxBytes) throw new HttpError(413, "Data terlalu besar.");
  try {
    const body = text ? JSON.parse(text) : {};
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
    return body;
  } catch {
    throw new HttpError(400, "Format data tidak valid.");
  }
}

/** Wraps a route handler: origin check for writes, uniform error responses, no-store caching. */
export function handler(fn) {
  return async (request, ctx) => {
    try {
      if (!["GET", "HEAD"].includes(request.method) && !sameOrigin(request)) {
        return fail(403, "Asal permintaan tidak diizinkan.");
      }
      const res = await fn(request, ctx);
      res.headers.set("Cache-Control", "no-store");
      return res;
    } catch (e) {
      if (e instanceof HttpError) {
        const res = fail(e.status, e.message, e.extra);
        if (e.extra?.retryAfter) res.headers.set("Retry-After", String(e.extra.retryAfter));
        return res;
      }
      if (e instanceof DbUnavailableError) return fail(503, "Layanan sedang tidak tersedia.");
      console.error("[jd] api error:", e);
      const { captureError } = await import("./errors");
      await captureError({ source: "server", message: e?.message || String(e), stack: e?.stack, path: new URL(request.url).pathname });
      return fail(500, "Terjadi kesalahan di server.");
    }
  };
}
