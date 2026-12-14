import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { BOOKING_STATUSES } from "@/server/validate";

export const PATCH = handler(async (request, ctx) => {
  await requireAdmin(request);
  const { id } = await ctx.params;
  const body = await readJson(request, 2000);
  if (!BOOKING_STATUSES.includes(body.status)) throw new HttpError(400, "Status tidak dikenal.");

  if (body.status === "Dikonfirmasi") {
    const all = await db().listBookings();
    const target = all.find((b) => String(b.id) === String(id));
    if (!target) throw new HttpError(404, "Pesanan tidak ditemukan.");
    const conflict = all.some(
      (b) => String(b.id) !== String(id) && b.date === target.date && b.status === "Dikonfirmasi"
    );
    if (conflict) {
      throw new HttpError(409, `Tanggal ${target.date} sudah memiliki jadwal lain yang dikonfirmasi.`);
    }
  }

  await db().updateBooking(id, { status: body.status });
  return json({ ok: true });
});

export const DELETE = handler(async (request, ctx) => {
  await requireAdmin(request);
  const { id } = await ctx.params;
  await db().deleteBooking(id);
  return json({ ok: true });
});
