import "server-only";
import { createHmac } from "node:crypto";
import { getPackage } from "@/data/invitation-packages";

/**
 * Admin notifications for new bookings and invitation orders.
 *
 * - WhatsApp through Fonnte: set FONNTE_TOKEN and ADMIN_NOTIFY_WA (one or more
 *   numbers, comma separated, in 62... format).
 * - Webhook (optional): set NOTIFY_WEBHOOK_URL, and NOTIFY_WEBHOOK_SECRET to sign
 *   the body (header X-JD-Signature: sha256=<hex>). Useful for n8n, Make or email.
 *
 * Nothing set means nothing is sent. A failed send is logged and never fails the
 * visitor's request: notifications run after the response (see `after` in the routes).
 */
const FONNTE_URL = process.env.FONNTE_API_URL || "https://api.fonnte.com/send";
const TIMEOUT_MS = 8000;

function targets() {
  return (process.env.ADMIN_NOTIFY_WA || "")
    .split(",")
    .map((n) => n.replace(/[^\d]/g, "").replace(/^0/, "62"))
    .filter((n) => /^62\d{8,13}$/.test(n));
}

export function notifyChannels() {
  return {
    whatsapp: Boolean(process.env.FONNTE_TOKEN && targets().length),
    webhook: Boolean(process.env.NOTIFY_WEBHOOK_URL),
    recipients: targets().map((n) => `${n.slice(0, 4)}••••${n.slice(-3)}`),
  };
}

/** One line of visitor text: no line breaks, so it cannot fake extra lines in the message. */
const line = (v, max = 120) =>
  String(v ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, max) || "-";

const tierName = (id) => (id ? getPackage(id)?.name || line(id, 20) : "-");

const rupiah = (n) => (typeof n === "number" ? `Rp${n.toLocaleString("id-ID")}` : "-");

const dateId = (iso) => {
  if (!iso) return "-";
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};

function siteUrl(path) {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
  return base ? `${base}${path}` : null;
}

export function bookingMessage(b) {
  const link = siteUrl("/admin/bookings");
  return [
    "*Booking baru masuk* 🎶",
    "",
    `Nama: ${line(b.name)}`,
    `WhatsApp: ${line(b.whatsapp, 20)}`,
    `Tanggal: ${dateId(b.date)}`,
    `Venue: ${line(b.venue, 200)}`,
    `Paket: ${line(b.packageName)}`,
    b.themeName ? `Undangan: ${line(b.themeName)} (${tierName(b.invitationPackage)})` : null,
    `Total: ${rupiah(b.totalPrice)}`,
    b.notes ? `Catatan: ${line(b.notes, 300)}` : null,
    "",
    "Status: Menunggu Konfirmasi",
    link ? `Buka: ${link}` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

export function orderMessage(c, themeName) {
  const link = siteUrl("/admin/clients");
  return [
    "*Pesanan undangan baru* 💌",
    "",
    `Mempelai: ${line(c.groom)} & ${line(c.bride)}`,
    `Tema: ${line(themeName || c.themeId)}`,
    `Paket undangan: ${tierName(c.tier)}`,
    c.eventDateISO ? `Tanggal acara: ${dateId(c.eventDateISO)}` : c.dateStr ? `Tanggal acara: ${line(c.dateStr, 80)}` : null,
    `Alamat: ${siteUrl(`/invite-wedding/${c.id}`) || `/invite-wedding/${c.id}`}`,
    "",
    "Status: Nonaktif (perlu dicek sebelum diaktifkan)",
    link ? `Buka: ${link}` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

async function sendWhatsApp(message) {
  const form = new FormData();
  form.append("target", targets().join(","));
  form.append("message", message);
  const res = await fetch(FONNTE_URL, {
    method: "POST",
    headers: { Authorization: process.env.FONNTE_TOKEN },
    body: form,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || out?.status === false) throw new Error(`Fonnte: ${out?.reason || res.status}`);
}

async function sendWebhook(event, message, data) {
  const body = JSON.stringify({ event, message, data, sentAt: new Date().toISOString() });
  const headers = { "Content-Type": "application/json" };
  if (process.env.NOTIFY_WEBHOOK_SECRET) {
    headers["X-JD-Signature"] = `sha256=${createHmac("sha256", process.env.NOTIFY_WEBHOOK_SECRET).update(body).digest("hex")}`;
  }
  const res = await fetch(process.env.NOTIFY_WEBHOOK_URL, {
    method: "POST",
    headers,
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Webhook: ${res.status}`);
}

/**
 * Sends to every configured channel. Resolves to { whatsapp, webhook } with
 * "sent", "failed: ..." or "off" per channel; it never throws.
 */
export async function notifyAdmin(event, message, data = {}) {
  const ch = notifyChannels();
  const result = { whatsapp: "off", webhook: "off" };
  await Promise.all([
    ch.whatsapp &&
      sendWhatsApp(message).then(
        () => (result.whatsapp = "sent"),
        (e) => (result.whatsapp = `failed: ${e?.message || e}`)
      ),
    ch.webhook &&
      sendWebhook(event, message, data).then(
        () => (result.webhook = "sent"),
        (e) => (result.webhook = `failed: ${e?.message || e}`)
      ),
  ]);
  for (const [k, v] of Object.entries(result)) if (v.startsWith("failed")) console.warn(`[jd] Notifikasi ${k} gagal (${event}): ${v}`);
  return result;
}
