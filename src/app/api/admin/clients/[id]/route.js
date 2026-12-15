import { activeUntilFrom, cleanClientFields, finalizeClientPatch } from "@/server/clients";
import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { CLIENT_STATUSES, isoDate } from "@/server/validate";

async function existing(ctx) {
  const { id } = await ctx.params;
  const client = await db().getClient(id);
  if (!client) throw new HttpError(404, "Klien tidak ditemukan.");
  return client;
}

export const PATCH = handler(async (request, ctx) => {
  await requireAdmin(request);
  const client = await existing(ctx);
  const body = await readJson(request, 12_000_000);
  const patch = finalizeClientPatch(client, cleanClientFields(body, { allowData: true }));
  if ("status" in body) {
    if (!CLIENT_STATUSES.includes(body.status)) throw new HttpError(400, "Status tidak dikenal.");
    patch.status = body.status;
  }
  if ("activeUntil" in body) {
    // Admin may extend or clear the active period by hand ("" = no end date).
    patch.activeUntil = body.activeUntil ? isoDate(body.activeUntil) || client.activeUntil || null : null;
  } else if (patch.status === "Aktif" && !client.activeUntil) {
    // The active period starts the first time the invitation goes live.
    patch.activeUntil = activeUntilFrom({ ...client, ...patch });
  }
  await db().updateClient(client.id, patch);
  return json({ ok: true });
});

export const DELETE = handler(async (request, ctx) => {
  await requireAdmin(request);
  const client = await existing(ctx);
  await db().deleteClient(client.id);
  return json({ ok: true });
});
