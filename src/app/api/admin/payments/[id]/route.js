import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";

/** Marks a payment as cancelled (e.g. a transfer that bounced). Midtrans payments follow Midtrans. */
export const PATCH = handler(async (request, ctx) => {
  await requireAdmin(request);
  const { id } = await ctx.params;
  const body = await readJson(request, 1000);
  const p = await db().getPayment(id);
  if (!p) throw new HttpError(404, "Pembayaran tidak ditemukan.");
  if (p.method === "midtrans") throw new HttpError(400, "Status pembayaran Midtrans mengikuti Midtrans.");
  if (!["lunas", "batal"].includes(body.status)) throw new HttpError(400, "Status tidak dikenal.");
  await db().updatePayment(id, { status: body.status });
  return json({ ok: true });
});

/** Only super admins may delete payment records, and only manual ones. */
export const DELETE = handler(async (request, ctx) => {
  await requireAdmin(request, { superadmin: true });
  const { id } = await ctx.params;
  const p = await db().getPayment(id);
  if (!p) throw new HttpError(404, "Pembayaran tidak ditemukan.");
  if (p.method === "midtrans" && p.status === "lunas") throw new HttpError(400, "Pembayaran Midtrans yang lunas tidak bisa dihapus.");
  await db().deletePayment(id);
  return json({ ok: true });
});
