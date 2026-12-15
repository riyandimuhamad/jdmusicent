import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { invoiceNumber, invoicePath, midtransEnabled, paymentSettings, paymentSummary } from "@/server/payments";
import { isoDate, str } from "@/server/validate";

async function load(id) {
  const booking = await db().getBooking(id);
  if (!booking) throw new HttpError(404, "Pesanan tidak ditemukan.");
  const [payments, settings] = await Promise.all([db().listPayments(id), db().getSettings()]);
  return { booking, payments, settings };
}

function view({ booking, payments, settings }) {
  return {
    invoiceNo: invoiceNumber(booking),
    invoicePath: invoicePath(booking),
    summary: paymentSummary(booking, payments, settings),
    payments,
    midtrans: midtransEnabled(),
    bankReady: Boolean(paymentSettings(settings).bankAccount),
  };
}

export const GET = handler(async (request, ctx) => {
  await requireAdmin(request);
  const { id } = await ctx.params;
  return json(view(await load(id)));
});

/** Records a payment received outside Midtrans (bank transfer or cash). */
export const POST = handler(async (request, ctx) => {
  const admin = await requireAdmin(request);
  const { id } = await ctx.params;
  const data = await load(id);
  const body = await readJson(request, 4000);

  const amount = Math.round(Number(body.amount));
  if (!Number.isFinite(amount) || amount < 1000) throw new HttpError(400, "Nominal minimal Rp1.000.");
  if (amount > 1_000_000_000) throw new HttpError(400, "Nominal terlalu besar.");
  const kind = ["dp", "pelunasan", "lainnya"].includes(body.kind) ? body.kind : "lainnya";
  const method = body.method === "tunai" ? "tunai" : "transfer";
  const paidDate = body.paidAt ? isoDate(body.paidAt) : new Date().toISOString().slice(0, 10);
  if (!paidDate) throw new HttpError(400, "Tanggal bayar tidak valid.");

  await db().insertPayment({
    bookingId: data.booking.id,
    kind,
    amount,
    method,
    status: "lunas",
    paidAt: new Date(`${paidDate}T12:00:00+07:00`).toISOString(),
    note: str(body.note, 300),
    createdBy: admin.username,
  });
  return json(view(await load(id)), { status: 201 });
});
