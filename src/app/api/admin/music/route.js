import { randomUUID } from "node:crypto";
import { limitOrThrow, requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, HttpError } from "@/server/http";

/** Background music for an invitation. Uploaded by the JD team only (licensed audio). */
const MAX = 12 * 1024 * 1024;
const BUCKET = "music";

/** Detects the real audio type from the file's first bytes instead of trusting its name. */
function sniff(buf) {
  // MP3 with an ID3 tag, or a bare MPEG audio frame (sync word 0xFFE / 0xFFF).
  if (buf.slice(0, 3).toString("latin1") === "ID3") return ["audio/mpeg", "mp3"];
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0 && (buf[1] & 0x06) !== 0) return ["audio/mpeg", "mp3"];
  // MPEG-4 audio (.m4a): "ftyp" box with an audio brand.
  if (buf.slice(4, 8).toString("latin1") === "ftyp" && /^(M4A |M4B |mp42|isom|dash)$/.test(buf.slice(8, 12).toString("latin1"))) {
    return ["audio/mp4", "m4a"];
  }
  return null;
}

export const POST = handler(async (request) => {
  const admin = await requireAdmin(request);
  await limitOrThrow(`music:${admin?.username || "admin"}`, 40, 60 * 60 * 1000, "Terlalu banyak unggahan. Coba lagi nanti.");
  if (Number(request.headers.get("content-length") || 0) > MAX + 64 * 1024) throw new HttpError(413, "Ukuran audio maksimal 12 MB.");

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") throw new HttpError(400, "Pilih berkas audio yang akan diunggah.");
  if (file.size > MAX) throw new HttpError(413, "Ukuran audio maksimal 12 MB.");
  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) throw new HttpError(415, "Format audio harus MP3 atau M4A.");

  const url = await db().upload(`bgm/${Date.now()}-${randomUUID()}.${type[1]}`, buf, type[0], BUCKET);
  return json({ url }, { status: 201 });
});
