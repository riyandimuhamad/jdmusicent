import { timingSafeEqual } from "node:crypto";
import { runBackup } from "@/server/backup";
import { captureError } from "@/server/errors";
import { json } from "@/server/http";
import { notifyAdmin } from "@/server/notify";

export const maxDuration = 60;

function authorized(request) {
  const secret = process.env.CRON_SECRET || "";
  if (secret.length < 16) return false;
  const given = Buffer.from(request.headers.get("authorization") || "");
  const want = Buffer.from(`Bearer ${secret}`);
  return given.length === want.length && timingSafeEqual(given, want);
}

/**
 * Scheduled backup. Called daily by .github/workflows/backup.yml (or Vercel Cron) with
 * `Authorization: Bearer CRON_SECRET`. Without a CRON_SECRET of 16+ characters it refuses.
 */
async function run(request) {
  if (!authorized(request)) return json({ error: "Tidak diizinkan." }, { status: 401 });
  try {
    const out = await runBackup("cron");
    return json({ ok: true, ...out });
  } catch (e) {
    await captureError({ source: "server", message: `Backup gagal: ${e?.message || e}`, stack: e?.stack, path: "/api/cron/backup" });
    await notifyAdmin("backup.failed", `*Backup otomatis gagal* ❌\n\n${String(e?.message || e).slice(0, 300)}`);
    return json({ ok: false, error: "Backup gagal." }, { status: 500 });
  }
}

export const GET = run;
export const POST = run;
