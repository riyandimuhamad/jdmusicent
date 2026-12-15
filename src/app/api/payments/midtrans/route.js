import { after } from "next/server";
import { db } from "@/server/db";
import { handler, json } from "@/server/http";
import { notifyAdmin } from "@/server/notify";
import {
  fetchMidtransStatus,
  invoiceNumber,
  mapMidtransStatus,
  midtransEnabled,
  validMidtransSignature,
} from "@/server/payments";

const rupiah = (n) => `Rp${Number(n || 0).toLocaleString("id-ID")}`;

/**
 * Midtrans HTTP notification. The body is only a hint: after the signature check we ask
 * Midtrans for the transaction status ourselves and store that, so a replayed or forged
 * notification cannot mark anything as paid.
 */
export const POST = handler(async (request) => {
  if (!midtransEnabled()) return json({ ok: false }, { status: 404 });
  const n = await request.json().catch(() => null);
  if (!n || !validMidtransSignature(n)) return json({ ok: false }, { status: 401 });

  const payment = await db().findPaymentByOrderId(String(n.order_id));
  if (!payment) return json({ ok: true }); // not ours: acknowledge so Midtrans stops retrying

  const status = await fetchMidtransStatus(payment.orderId);
  if (Number(status.gross_amount) !== Number(payment.amount)) {
    console.warn(`[jd] Nominal Midtrans tidak cocok untuk ${payment.orderId}`);
    return json({ ok: false }, { status: 400 });
  }
  const next = mapMidtransStatus(status);
  if (payment.status === "lunas" || next === payment.status) return json({ ok: true });

  await db().updatePayment(payment.id, {
    status: next,
    gatewayStatus: String(status.transaction_status || ""),
    ...(next === "lunas" ? { paidAt: new Date().toISOString() } : {}),
  });

  if (next === "lunas") {
    const booking = await db().getBooking(payment.bookingId);
    if (booking) {
      after(() =>
        notifyAdmin(
          "payment.paid",
          [
            `*${payment.kind === "dp" ? "DP" : "Pembayaran"} diterima lewat Midtrans* 💳`,
            "",
            `Invoice: ${invoiceNumber(booking)}`,
            `Nama: ${String(booking.name || "").replace(/\s+/g, " ").slice(0, 120)}`,
            `Tanggal acara: ${booking.date}`,
            `Nominal: ${rupiah(payment.amount)}`,
            "",
            "Cek dan konfirmasi jadwal di panel admin.",
          ].join("\n"),
          { bookingId: booking.id, orderId: payment.orderId, amount: payment.amount }
        )
      );
    }
  }
  return json({ ok: true });
});
