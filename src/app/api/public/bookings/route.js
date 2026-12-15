import packagesData from "@/data/live-music-packages.json";
import themesData from "@/data/themes.json";
import {
  bundledInvitationPrice,
  isBonusLivePackage,
  normalizeBundling,
} from "@/lib/pricing/invitation";
import { getPackage, isPackageId } from "@/data/invitation-packages";
import { limitOrThrow } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { after } from "next/server";
import { bookingMessage, notifyAdmin } from "@/server/notify";
import { trackServer } from "@/server/analytics";
import { clientIp } from "@/server/rate-limit";
import { isoDate, required, str, WA_REGEX } from "@/server/validate";

function computeTotalPrice(pkg, theme, invitationPackage, settings) {
  const liveCfg = settings?.liveMusic?.[pkg.id];
  const pkgPrice =
    liveCfg && typeof liveCfg.basePrice === "number"
      ? Math.max(0, liveCfg.basePrice - (Number(liveCfg.discount) || 0))
      : pkg.price;
  const bonus = isBonusLivePackage(pkg.id, settings);
  const invPrice = theme ? bundledInvitationPrice(invitationPackage, settings, bonus) : 0;
  return pkgPrice + invPrice;
}

/** Public availability map: exposes only booked/held ISO dates, never client PII. */
export const GET = handler(async () => {
  const today = new Date().toISOString().slice(0, 10);
  const rows = await db().listBookings();
  const confirmed = new Set();
  const pending = new Set();

  for (const b of rows) {
    if (!b?.date || b.date < today) continue;
    if (b.status === "Dikonfirmasi") confirmed.add(b.date);
    else if (b.status === "Menunggu Konfirmasi") pending.add(b.date);
  }
  for (const d of confirmed) pending.delete(d);

  return json({
    confirmedDates: [...confirmed].sort(),
    pendingDates: [...pending].sort(),
  });
});

export const POST = handler(async (request) => {
  const body = await readJson(request, 20_000);
  if (body.website) return json({ ok: true }); // honeypot: bots fill every field
  await limitOrThrow(`booking:${clientIp(request)}`, 5, 10 * 60 * 1000, "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.");

  const whatsapp = str(body.whatsapp, 20).replace(/[\s-]+/g, "");
  if (!WA_REGEX.test(whatsapp)) throw new HttpError(400, "Nomor WhatsApp tidak valid.");
  const date = isoDate(body.date);
  if (!date) throw new HttpError(400, "Tanggal acara tidak valid.");
  const pkg = packagesData.find((p) => p.id === body.packageId);
  if (!pkg) throw new HttpError(400, "Paket tidak dikenal.");
  if (body.themeId && !themesData.some((t) => t.id === body.themeId)) {
    throw new HttpError(400, "Tema undangan tidak dikenal.");
  }
  const theme = body.themeId ? themesData.find((t) => t.id === body.themeId) : null;

  const [existingBookings, settings] = await Promise.all([db().listBookings(), db().getSettings()]);
  const isConfirmedTaken = existingBookings.some((b) => b.date === date && b.status === "Dikonfirmasi");
  if (isConfirmedTaken) {
    throw new HttpError(409, "Tanggal tersebut sudah terisi (terkonfirmasi). Silakan pilih tanggal lain.");
  }

  const bundling = normalizeBundling(settings);
  const effectiveTheme = bundling.enabled ? theme : null;
  const invitationPackage = effectiveTheme
    ? getPackage(isPackageId(body.invitationPackage) ? body.invitationPackage : "premium").id
    : null;
  const totalPrice = computeTotalPrice(pkg, effectiveTheme, invitationPackage, settings);

  const row = await db().insertBooking({
    name: required(body.name, 120, "Nama wajib diisi."),
    whatsapp,
    date,
    venue: required(body.venue, 200, "Venue wajib diisi."),
    packageId: pkg.id,
    packageName: pkg.name,
    themeId: effectiveTheme?.id || null,
    themeName: effectiveTheme?.name || null,
    invitationPackage,
    totalPrice,
    notes: str(body.notes, 2000),
    status: "Menunggu Konfirmasi",
  });
  // After the response, so a slow or failing WhatsApp gateway never delays the visitor.
  after(() => trackServer("booking", "/booking"));
  after(() => notifyAdmin("booking.created", bookingMessage(row), { id: row.id, date: row.date, packageId: row.packageId }));
  return json({ id: row.id, totalPrice }, { status: 201 });
});
