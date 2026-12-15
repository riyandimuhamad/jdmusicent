import { limitOrThrow } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import {
  checkInvoiceToken,
  createSnap,
  invoicePath,
  midtransEnabled,
  newOrderId,
  paymentSummary,
} from "@/server/payments";
import { clientIp } from "@/server/rate-limit";

/** Starts a Midtrans payment for the DP or the remaining balance. The amount is computed here, never sent by the browser. */
export const POST = handler(async (request, ctx) => {
  const { id } = await ctx.params;
  const body = await readJson(request, 1000);
  await limitOrThrow(`pay:${clientIp(request)}`, 10, 10 * 60 * 1000, "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
  if (!checkInvoiceToken(id, body.t)) throw new HttpError(404, "Invoice tidak ditemukan.");
  if (!midtransEnabled()) throw new HttpError(400, "Pembayaran online belum tersedia. Silakan transfer manual.");

  const booking = await db().getBooking(id);
  if (!booking) throw new HttpError(404, "Invoice tidak ditemukan.");
  if (booking.status === "Ditolak") throw new HttpError(400, "Pesanan ini sudah dibatalkan.");

  const [payments, settings] = await Promise.all([db().listPayments(id), db().getSettings()]);
  const sum = paymentSummary(booking, payments, settings);
  const kind = body.kind === "pelunasan" ? "pelunasan" : "dp";
  const amount = kind === "dp" ? sum.dpOutstanding : sum.remaining;
  if (amount < 1000) throw new HttpError(400, kind === "dp" ? "DP sudah dibayar." : "Tagihan sudah lunas.");

  const orderId = newOrderId(booking, kind);
  const origin = new URL(request.url).origin;
  const snap = await createSnap({ orderId, amount, booking, kind, finishUrl: `${process.env.NEXT_PUBLIC_SITE_URL || origin}${invoicePath(booking)}` });
  await db().insertPayment({ bookingId: booking.id, kind, amount, method: "midtrans", status: "menunggu", orderId });
  return json({ redirectUrl: snap.redirectUrl });
});
