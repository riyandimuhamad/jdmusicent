import "server-only";
import { gzipSync } from "node:zlib";
import { db } from "./db";

/**
 * Database backups to the private `backups` bucket: one gzipped JSON file per run,
 * holding every table. Photos and music stay in their own buckets and are not copied.
 * The newest BACKUP_KEEP files (default 30) are kept; older ones are removed.
 * Analytics rows older than 400 days are pruned on the same run.
 */
export const BACKUP_BUCKET = "backups";
export const BACKUP_NAME = /^jd-backup-\d{4}-\d{2}-\d{2}-\d{4}(-[a-z]+)?\.json\.gz$/;

function stamp(d = new Date()) {
  const w = new Date(d.getTime() + 7 * 3600_000).toISOString(); // WIB
  return `${w.slice(0, 10)}-${w.slice(11, 13)}${w.slice(14, 16)}`;
}

export async function runBackup(trigger = "cron") {
  const tables = await db().dumpAll();
  const counts = Object.fromEntries(Object.entries(tables).map(([k, v]) => [k, v.length]));
  const payload = { app: "jdmusicent", version: 1, createdAt: new Date().toISOString(), trigger, counts, tables };
  const buf = gzipSync(Buffer.from(JSON.stringify(payload)));
  const name = `jd-backup-${stamp()}${trigger === "manual" ? "-manual" : ""}.json.gz`;
  await db().putPrivate(BACKUP_BUCKET, name, buf, "application/gzip");

  const keep = Math.max(3, Number(process.env.BACKUP_KEEP) || 30);
  const files = (await db().listPrivate(BACKUP_BUCKET)).filter((f) => BACKUP_NAME.test(f.name)).sort((a, b) => (a.name < b.name ? 1 : -1));
  await db().removePrivate(BACKUP_BUCKET, files.slice(keep).map((f) => f.name));

  try {
    await db().pruneEvents(new Date(Date.now() - 400 * 86400_000).toISOString());
  } catch (e) {
    console.warn("[jd] gagal merapikan data analitik lama:", e?.message || e);
  }
  return { name, size: buf.length, counts };
}

export async function listBackups() {
  return (await db().listPrivate(BACKUP_BUCKET)).filter((f) => BACKUP_NAME.test(f.name)).sort((a, b) => (a.name < b.name ? 1 : -1));
}
