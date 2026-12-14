import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json } from "@/server/http";

export const GET = handler(async (request) => {
  await requireAdmin(request);
  const [clients, bookings, guests] = await Promise.all([db().listClients(), db().listBookings(), db().listGuests()]);
  const activities = [
    ...bookings.slice(0, 5).map((b) => ({
      id: `b_${b.id}`,
      type: "booking",
      title: `Pesanan Baru: ${b.packageName || "Live Band"}`,
      description: `${b.name} (${b.date})`,
      created_at: b.created_at,
    })),
    ...guests.slice(0, 5).map((g) => ({
      id: `g_${g.id}`,
      type: "rsvp",
      title: `RSVP ${g.status === "hadir" ? "Hadir" : "Tidak Hadir"}`,
      description: `${g.name} untuk acara ${g.client_id}`,
      created_at: g.created_at,
    })),
  ]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);
  return json({
    stats: {
      bookings: { total: bookings.length, pending: bookings.filter((b) => b.status === "Menunggu Konfirmasi").length },
      clients: { total: clients.length },
      rsvps: {
        total: guests.length,
        attending: guests.filter((g) => g.status === "hadir").length,
        absent: guests.filter((g) => g.status === "tidak").length,
      },
    },
    activities,
  });
});
