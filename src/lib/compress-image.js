/**
 * Shrinks a photo in the browser before upload: longest side at most 2000 px,
 * WebP (or JPEG where WebP encoding is missing) at high quality. A phone photo of
 * 3–6 MB becomes roughly 300–700 KB and still looks sharp full screen.
 *
 * Small files are sent untouched, and PNGs under the server limit are kept as
 * they are, so a QRIS code is never blurred by lossy compression.
 */
const MAX_SIDE = 2000;
const QUALITY = 0.86;
const SKIP_BELOW = 500 * 1024;
const SERVER_LIMIT = 2 * 1024 * 1024;

function toBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function compressImage(file) {
  if (typeof window === "undefined" || !(file instanceof Blob) || !/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  if (file.size <= SKIP_BELOW) return file;
  if (file.type === "image/png" && file.size <= SERVER_LIMIT) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    let blob = await toBlob(canvas, "image/webp", QUALITY);
    if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg", QUALITY);
    if (!blob || blob.size >= file.size) return file;
    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    const name = (file.name || "foto").replace(/\.[^.]+$/, "") + "." + ext;
    return new File([blob], name, { type: blob.type });
  } catch {
    return file;
  }
}
