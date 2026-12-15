import { limitOrThrow, requireAdmin } from "@/server/guards";
import { handler, json } from "@/server/http";
import { listBackups, runBackup } from "@/server/backup";

export const maxDuration = 60;

export const GET = handler(async (request) => {
  await requireAdmin(request, { superadmin: true });
  return json({ backups: await listBackups(), scheduled: Boolean(process.env.CRON_SECRET && process.env.CRON_SECRET.length >= 16) });
});

export const POST = handler(async (request) => {
  const admin = await requireAdmin(request, { superadmin: true });
  await limitOrThrow(`backup:${admin.username}`, 5, 60 * 60 * 1000, "Backup manual dibatasi 5 kali per jam.");
  return json(await runBackup("manual"), { status: 201 });
});
