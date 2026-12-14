import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json } from "@/server/http";

/** Removes a wish, e.g. spam or abuse in a couple's guest book. */
export const DELETE = handler(async (request, ctx) => {
  await requireAdmin(request);
  const { id } = await ctx.params;
  await db().deleteGuest(id);
  return json({ ok: true });
});
