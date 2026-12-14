import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";

/** Price overrides: { [id]: { price?: number, originalPrice?: number, ... } } with numbers only. */
function cleanPrices(section) {
  if (!section || typeof section !== "object" || Array.isArray(section)) return {};
  const out = {};
  for (const [id, entry] of Object.entries(section).slice(0, 300)) {
    if (!/^[a-z0-9-]{1,80}$/i.test(id) || !entry || typeof entry !== "object") continue;
    const clean = {};
    for (const [k, v] of Object.entries(entry).slice(0, 10)) {
      if (!/^[a-zA-Z]{1,30}$/.test(k)) continue;
      if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1_000_000_000) clean[k] = v;
      else if (typeof v === "boolean") clean[k] = v;
      else if (typeof v === "string" && v.length <= 200) clean[k] = v;
    }
    out[id] = clean;
  }
  return out;
}

export const GET = handler(async (request) => {
  await requireAdmin(request);
  return json(await db().getSettings());
});

export const PUT = handler(async (request) => {
  await requireAdmin(request, { superadmin: true });
  const body = await readJson(request, 200_000);
  if (!body.liveMusic && !body.invitations) throw new HttpError(400, "Tidak ada yang disimpan.");
  const current = await db().getSettings();
  await db().updateSettings({
    liveMusic: body.liveMusic ? cleanPrices(body.liveMusic) : current.liveMusic,
    invitations: body.invitations ? cleanPrices(body.invitations) : current.invitations,
  });
  return json({ ok: true });
});
