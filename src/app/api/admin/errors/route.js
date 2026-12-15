import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json } from "@/server/http";

export const GET = handler(async (request) => {
  await requireAdmin(request, { superadmin: true });
  return json(await db().listErrors());
});

/** Clears errors already marked as resolved. */
export const DELETE = handler(async (request) => {
  await requireAdmin(request, { superadmin: true });
  await db().deleteResolvedErrors();
  return json({ ok: true });
});
