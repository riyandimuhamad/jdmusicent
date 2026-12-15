import { normalizeSiteContent } from "@/data/site-content";
import { normalizeBundling } from "@/lib/pricing/invitation";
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

/** DP percentage, due days, bank account shown on invoices, and a short invoice note. */
function cleanPayment(p) {
  if (!p || typeof p !== "object" || Array.isArray(p)) return {};
  const text = (v, max) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
  const num = (v, min, max, def) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
  };
  return {
    dpPercent: num(p.dpPercent, 10, 100, 30),
    dueDays: num(p.dueDays, 1, 60, 7),
    bankName: text(p.bankName, 60),
    bankAccount: text(p.bankAccount, 40).replace(/[^0-9 -]/g, ""),
    bankHolder: text(p.bankHolder, 80),
    note: text(p.note, 400),
  };
}

export const GET = handler(async (request) => {
  await requireAdmin(request);
  const s = await db().getSettings();
  return json({
    ...s,
    bundling: normalizeBundling(s),
    content: normalizeSiteContent(s.content),
  });
});

export const PUT = handler(async (request) => {
  await requireAdmin(request, { superadmin: true });
  const body = await readJson(request, 350_000);
  if (!body.liveMusic && !body.invitations && !body.payment && !body.bundling && !body.content) {
    throw new HttpError(400, "Tidak ada yang disimpan.");
  }
  const current = await db().getSettings();
  const nextContent = body.content
    ? normalizeSiteContent({ ...normalizeSiteContent(current.content), ...body.content })
    : current.content;
  await db().updateSettings({
    liveMusic: body.liveMusic ? cleanPrices(body.liveMusic) : current.liveMusic,
    invitations: body.invitations ? cleanPrices(body.invitations) : current.invitations,
    payment: body.payment ? cleanPayment(body.payment) : current.payment,
    bundling: body.bundling ? normalizeBundling({ bundling: body.bundling }) : current.bundling,
    content: nextContent,
  });
  return json({ ok: true });
});
