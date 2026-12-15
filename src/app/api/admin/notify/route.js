import { limitOrThrow, requireAdmin } from "@/server/guards";
import { handler, json } from "@/server/http";
import { notifyAdmin, notifyChannels } from "@/server/notify";

/** Which channels are configured (numbers masked). */
export const GET = handler(async (request) => {
  await requireAdmin(request);
  return json(notifyChannels());
});

/** Sends a test message to every configured channel and reports each result. */
export const POST = handler(async (request) => {
  const admin = await requireAdmin(request);
  await limitOrThrow(`notify-test:${admin.username}`, 5, 10 * 60 * 1000, "Tes notifikasi dibatasi 5 kali per 10 menit.");
  const result = await notifyAdmin(
    "test",
    `*Tes notifikasi JD Music* ✅\n\nPesan ini dikirim oleh ${admin.name || admin.username} dari halaman Pengaturan. Kalau pesan ini sampai, notifikasi booking dan pesanan baru sudah aktif.`,
    { by: admin.username }
  );
  return json({ ...notifyChannels(), result });
});
