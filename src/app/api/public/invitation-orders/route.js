import { cleanClientFields, finalizeClientPatch } from "@/server/clients";
import { limitOrThrow } from "@/server/guards";
import { db, newPin } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { after } from "next/server";
import themesData from "@/data/themes.json";
import { notifyAdmin, orderMessage } from "@/server/notify";
import { trackServer } from "@/server/analytics";
import { clientIp } from "@/server/rate-limit";
import { slugify } from "@/server/validate";

export const POST = handler(async (request) => {
  const body = await readJson(request, 50_000);
  if (body.website) return json({ id: null }); // honeypot
  await limitOrThrow(`order:${clientIp(request)}`, 5, 10 * 60 * 1000, "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.");

  const cleaned = cleanClientFields(body);
  // Audio files are installed by the JD team from the admin panel; an order only carries a reference link.
  if (cleaned.assets) delete cleaned.assets.bgmUrl;
  const fields = finalizeClientPatch(null, { tier: "premium", ...cleaned });
  if (!fields.groom || !fields.bride) throw new HttpError(400, "Nama kedua mempelai wajib diisi.");
  if (!fields.themeId) throw new HttpError(400, "Pilih tema undangan.");

  // The server picks the address, so nobody can claim or probe someone else's slug.
  const base = `${slugify(fields.groomNick || fields.groom) || "mempelai"}-${slugify(fields.brideNick || fields.bride) || "mempelai"}`;
  let id = base;
  for (let n = 2; await db().getClient(id); n++) {
    if (n > 50) throw new HttpError(409, "Alamat undangan sudah dipakai. Hubungi admin.");
    id = `${base}-${n}`;
  }
  // New orders stay inactive until the team has checked the data.
  await db().insertClient({ ...fields, id, status: "Nonaktif", pin: newPin() });
  const themeName = themesData.find((t) => t.id === fields.themeId)?.name;
  after(() => trackServer("order", "/undangan/booking"));
  after(() => notifyAdmin("order.created", orderMessage({ ...fields, id }, themeName), { id, themeId: fields.themeId, tier: fields.tier }));
  return json({ id }, { status: 201 });
});
