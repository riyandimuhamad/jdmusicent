import { activeUntilFrom, cleanClientFields, finalizeClientPatch } from "@/server/clients";
import { requireAdmin } from "@/server/guards";
import { db, newPin } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { CLIENT_STATUSES, slugify } from "@/server/validate";

export const GET = handler(async (request) => {
  await requireAdmin(request);
  return json(await db().listClients());
});

export const POST = handler(async (request) => {
  await requireAdmin(request);
  const body = await readJson(request, 12_000_000);
  const fields = finalizeClientPatch(null, cleanClientFields(body, { allowData: true }));
  if (!fields.groom || !fields.bride) throw new HttpError(400, "Nama kedua mempelai wajib diisi.");
  if (!fields.themeId) throw new HttpError(400, "Pilih tema undangan.");
  const id = slugify(body.id) || `${slugify(fields.groom)}-${slugify(fields.bride)}`;
  if (await db().getClient(id)) throw new HttpError(409, `Alamat undangan "${id}" sudah dipakai.`);
  const status = CLIENT_STATUSES.includes(body.status) ? body.status : "Aktif";
  const tier = fields.tier || "premium";
  const activeUntil = status === "Aktif" ? activeUntilFrom({ ...fields, tier }) : null;
  const row = await db().insertClient({ ...fields, tier, id, status, activeUntil, pin: newPin() });
  return json(row, { status: 201 });
});
