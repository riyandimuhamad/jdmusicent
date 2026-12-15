import { randomUUID } from "node:crypto";
import { limitOrThrow, requirePortal } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, HttpError } from "@/server/http";

const MAX = 2 * 1024 * 1024;

/** Detects the real image type from the file's first bytes instead of trusting its name. */
function sniff(buf) {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ["image/jpeg", "jpg"];
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return ["image/png", "png"];
  if (buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP") return ["image/webp", "webp"];
  return null;
}

export const POST = handler(async (request, ctx) => {
  const { slug } = await ctx.params;
  await requirePortal(request, slug);
  const client = await db().getClient(slug);
  if (!client || client.status === "Nonaktif" || client.status === "Diarsipkan") {
    throw new HttpError(404, "Portal tidak ditemukan atau belum aktif.");
  }
  await limitOrThrow(`upload:${slug}`, 60, 60 * 60 * 1000, "Terlalu banyak unggahan. Coba lagi nanti.");
  if (Number(request.headers.get("content-length") || 0) > MAX + 64 * 1024) throw new HttpError(413, "Ukuran foto maksimal 2 MB.");

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") throw new HttpError(400, "Pilih foto yang akan diunggah.");
  if (file.size > MAX) throw new HttpError(413, "Ukuran foto maksimal 2 MB.");
  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) throw new HttpError(415, "Format foto harus JPG, PNG, atau WebP.");

  // Each couple writes only inside its own folder, under a name it cannot choose.
  const url = await db().upload(`${slug}/${Date.now()}-${randomUUID()}.${type[1]}`, buf, type[0]);
  return json({ url }, { status: 201 });
});
