import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json } from "@/server/http";
import { paymentSummary } from "@/server/payments";

export const GET = handler(async (request) => {
  await requireAdmin(request);
  const [bookings, payments, settings] = await Promise.all([db().listBookings(), db().listPayments(), db().getSettings()]);
  const byBooking = new Map();
  for (const p of payments) byBooking.set(String(p.bookingId), [...(byBooking.get(String(p.bookingId)) || []), p]);
  return json(
    bookings.map((b) => {
      const s = paymentSummary(b, byBooking.get(String(b.id)) || [], settings);
      return { ...b, payment: { state: s.state, paid: s.paid, remaining: s.remaining } };
    })
  );
});
