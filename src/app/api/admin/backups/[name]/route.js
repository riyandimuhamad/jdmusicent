import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, HttpError } from "@/server/http";
import { BACKUP_BUCKET, BACKUP_NAME } from "@/server/backup";

/** Short-lived download link (5 minutes) for one backup file. */
export const GET = handler(async (request, ctx) => {
  await requireAdmin(request, { superadmin: true });
  const { name } = await ctx.params;
  if (!BACKUP_NAME.test(name)) throw new HttpError(404, "Backup tidak ditemukan.");
  return json({ url: await db().signedUrl(BACKUP_BUCKET, name, 300) });
});
