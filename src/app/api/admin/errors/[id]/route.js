import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";

export const PATCH = handler(async (request, ctx) => {
  await requireAdmin(request, { superadmin: true });
  const { id } = await ctx.params;
  const body = await readJson(request, 500);
  if (typeof body.resolved !== "boolean") throw new HttpError(400, "Data tidak valid.");
  await db().updateError(id, { resolved: body.resolved });
  return json({ ok: true });
});
