import packagesData from "@/data/packages.json";
import themesData from "@/data/themes.json";
import { limitOrThrow } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { clientIp } from "@/server/rate-limit";
import { isoDate, required, str, WA_REGEX } from "@/server/validate";

export const POST = handler(async (request) => {
  const body = await readJson(request, 20_000);
  if (body.website) return json({ ok: true }); // honeypot: bots fill every field
  limitOrThrow(`booking:${clientIp(request)}`, 5, 10 * 60 * 1000, "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.");

  const whatsapp = str(body.whatsapp, 20).replace(/[\s-]+/g, "");
  if (!WA_REGEX.test(whatsapp)) throw new HttpError(400, "Nomor WhatsApp tidak valid.");
  const date = isoDate(body.date);
  if (!date) throw new HttpError(400, "Tanggal acara tidak valid.");
  const pkg = packagesData.find((p) => p.id === body.packageId);
  if (!pkg) throw new HttpError(400, "Paket tidak dikenal.");
  const theme = body.themeId ? themesData.find((t) => t.id === body.themeId) : null;

  const row = await db().insertBooking({
    name: required(body.name, 120, "Nama wajib diisi."),
    whatsapp,
    date,
    venue: required(body.venue, 200, "Venue wajib diisi."),
    packageId: pkg.id,
    packageName: pkg.name,
    themeId: theme?.id || null,
    themeName: theme?.name || null,
    totalPrice: Math.max(0, Math.min(Number(body.totalPrice) || 0, 1_000_000_000)),
    notes: str(body.notes, 2000),
    status: "Menunggu Konfirmasi",
  });
  return json({ id: row.id }, { status: 201 });
});
