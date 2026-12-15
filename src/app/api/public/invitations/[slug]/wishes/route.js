import { after } from "next/server";
import { activeClient, publicWish } from "@/server/clients";
import { trackServer } from "@/server/analytics";
import { limitOrThrow } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { assertCleanWish } from "@/server/moderation";
import { clientIp } from "@/server/rate-limit";
import { required, str } from "@/server/validate";

export const GET = handler(async (_request, ctx) => {
  const { slug } = await ctx.params;
  await activeClient(slug);
  const rows = await db().listGuests(slug);
  return json(rows.slice(0, 300).map(publicWish));
});

export const POST = handler(async (request, ctx) => {
  const { slug } = await ctx.params;
  const body = await readJson(request, 6000);
  if (body.website) return json({ ok: true }); // honeypot
  await activeClient(slug);
  const ip = clientIp(request);
  await limitOrThrow(`wish:${ip}:${slug}`, 3, 10 * 60 * 1000, "Ucapan Anda sudah terkirim. Coba lagi nanti bila ingin menambah.");
  await limitOrThrow(`wish-all:${slug}`, 300, 60 * 60 * 1000, "Buku tamu sedang ramai. Coba lagi sebentar lagi.");

  const status = body.status === "tidak" ? "tidak" : body.status === "hadir" ? "hadir" : null;
  if (!status) throw new HttpError(400, "Pilih kehadiran.");
  const name = required(body.name, 80, "Nama wajib diisi.");
  const message = str(body.message, 500);
  assertCleanWish(name, message);

  const row = await db().insertGuest({
    client_id: slug,
    name,
    status,
    message,
  });
  after(() => trackServer("rsvp", `/invite-wedding/${slug}`, { clientId: slug }));
  return json(publicWish(row), { status: 201 });
});
