import "server-only";
import { createHash } from "node:crypto";
import { db } from "./db";
import { notifyAdmin } from "./notify";
import { rateLimit } from "./rate-limit";

/**
 * Error monitoring without an outside service: errors are grouped by fingerprint in
 * the `error_logs` table, shown in the admin panel, and a new (or returning) error
 * sends one WhatsApp message to the admin, at most 6 per hour.
 */

const NOISE = [
  /ResizeObserver loop/i,
  /^Script error\.?$/i,
  /chrome-extension:|moz-extension:|safari-extension:/i,
  /Failed to fetch dynamically imported module/i, // stale tab after a deploy; reload fixes it
  /Load failed$/i,
  /NEXT_NOT_FOUND|NEXT_REDIRECT/,
];

/** Drop query strings (an invoice link carries its token there) and cap the length. */
export function cleanErrorPath(p) {
  return String(p || "").split(/[?#]/)[0].slice(0, 300) || null;
}

function fingerprint(source, message, stack) {
  const msg = String(message).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, "<id>").replace(/\d+/g, "<n>").slice(0, 300);
  const frame = String(stack || "").split("\n").find((l) => /\bat\b|@/.test(l)) || "";
  const where = frame.replace(/:\d+:\d+\)?$/, "").replace(/\?[^)\s]*/, "").trim().slice(0, 200);
  return createHash("sha1").update(`${source}|${msg}|${where}`).digest("hex");
}

export function isNoise(message, stack) {
  const text = `${message}\n${stack || ""}`;
  return NOISE.some((r) => r.test(text));
}

/** Records an error. Never throws: monitoring must not cause the failure it watches. */
export async function captureError({ source = "server", message, stack, path, digest }) {
  try {
    const msg = String(message || "Error tanpa pesan").slice(0, 1000);
    if (isNoise(msg, stack)) return;
    const row = {
      fingerprint: fingerprint(source, msg, stack),
      source,
      message: msg,
      path: cleanErrorPath(path),
      stack: String(stack || "").slice(0, 4000) || null,
      digest: digest ? String(digest).slice(0, 100) : null,
    };
    const isNew = await db().logError(row);
    if (isNew && (await rateLimit("error-notify", 6, 60 * 60 * 1000)).ok) {
      const base = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
      await notifyAdmin(
        "error.new",
        [
          `*Error baru di situs* ⚠️ (${source === "client" ? "browser pengunjung" : "server"})`,
          "",
          msg.replace(/\s+/g, " ").slice(0, 300),
          row.path ? `Halaman: ${row.path}` : null,
          base ? `Detail: ${base}/admin/errors` : null,
        ]
          .filter(Boolean)
          .join("\n"),
        { source, path: row.path }
      );
    }
  } catch (e) {
    console.error("[jd] gagal mencatat error:", e?.message || e);
  }
}
