import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { getSecret } from "@/lib/auth-token";

/**
 * Down payments (DP) and invoices for live music bookings.
 *
 * - Manual: the team records a transfer or cash payment in the admin panel.
 * - Midtrans (optional): set MIDTRANS_SERVER_KEY (and MIDTRANS_IS_PRODUCTION=true for live).
 *   The client pays on Midtrans' own page; Midtrans calls /api/payments/midtrans, which
 *   checks the signature and then asks Midtrans for the status before trusting it.
 */

export const PAYMENT_DEFAULTS = { dpPercent: 30, dueDays: 7, bankName: "", bankAccount: "", bankHolder: "", note: "" };

export function paymentSettings(settings) {
  const p = { ...PAYMENT_DEFAULTS, ...(settings?.payment || {}) };
  p.dpPercent = Math.min(100, Math.max(10, Math.round(Number(p.dpPercent) || PAYMENT_DEFAULTS.dpPercent)));
  p.dueDays = Math.min(60, Math.max(1, Math.round(Number(p.dueDays) || PAYMENT_DEFAULTS.dueDays)));
  return p;
}

/** Stable, human-readable invoice number: JD-YYMMDD-XXXXXX. */
export function invoiceNumber(booking) {
  const d = new Date(booking.created_at || Date.now());
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  return `JD-${ymd}-${String(booking.id).replace(/-/g, "").slice(0, 6).toUpperCase()}`;
}

/** Unguessable token for the client's invoice link; changing JWT_SECRET invalidates old links. */
export function invoiceToken(bookingId) {
  return createHmac("sha256", Buffer.from(getSecret())).update(`invoice:${bookingId}`).digest("base64url").slice(0, 24);
}

export function checkInvoiceToken(bookingId, token) {
  const a = Buffer.from(invoiceToken(bookingId));
  const b = Buffer.from(String(token || ""));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function invoicePath(booking) {
  return `/invoice/${booking.id}?t=${invoiceToken(booking.id)}`;
}

/** DP rounded up to the nearest Rp1.000 so the amount is easy to transfer. */
export function dpAmount(total, percent) {
  return Math.min(total, Math.ceil((total * percent) / 100 / 1000) * 1000);
}

export function paymentSummary(booking, payments, settings) {
  const cfg = paymentSettings(settings);
  const total = Math.max(0, Number(booking.totalPrice) || 0);
  const dp = dpAmount(total, cfg.dpPercent);
  const paid = payments.filter((p) => p.status === "lunas").reduce((n, p) => n + Number(p.amount || 0), 0);
  const remaining = Math.max(0, total - paid);
  const state = total > 0 && paid >= total ? "lunas" : paid >= dp && paid > 0 ? "dp" : paid > 0 ? "sebagian" : "belum";
  const created = new Date(booking.created_at || Date.now());
  const due = new Date(created.getTime() + cfg.dueDays * 86400000).toISOString().slice(0, 10);
  return { total, dpPercent: cfg.dpPercent, dp, paid, remaining, state, dpDue: due, dpOutstanding: Math.max(0, dp - paid) };
}

export const STATE_LABEL = {
  belum: "Belum bayar",
  sebagian: "Dibayar sebagian",
  dp: "DP diterima",
  lunas: "Lunas",
};

/* -------------------------------------------------------------- Midtrans */

const SERVER_KEY = () => process.env.MIDTRANS_SERVER_KEY || "";
const IS_PROD = () => process.env.MIDTRANS_IS_PRODUCTION === "true";
const SNAP_URL = () =>
  process.env.MIDTRANS_SNAP_URL ||
  (IS_PROD() ? "https://app.midtrans.com/snap/v1/transactions" : "https://app.sandbox.midtrans.com/snap/v1/transactions");
const API_URL = () =>
  process.env.MIDTRANS_API_URL || (IS_PROD() ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com");

export const midtransEnabled = () => Boolean(SERVER_KEY());

const authHeader = () => `Basic ${Buffer.from(`${SERVER_KEY()}:`).toString("base64")}`;

/** Order ids are unique per attempt; Midtrans refuses to reuse one. */
export function newOrderId(booking, kind) {
  return `${invoiceNumber(booking)}-${kind === "dp" ? "DP" : "PL"}-${Date.now().toString(36).toUpperCase()}`;
}

export async function createSnap({ orderId, amount, booking, kind, finishUrl }) {
  const res = await fetch(SNAP_URL(), {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      transaction_details: { order_id: orderId, gross_amount: amount },
      item_details: [
        {
          id: kind,
          price: amount,
          quantity: 1,
          name: `${kind === "dp" ? "DP" : "Pelunasan"} ${String(booking.packageName || "Live music").slice(0, 30)}`,
        },
      ],
      customer_details: { first_name: String(booking.name || "").slice(0, 50), phone: String(booking.whatsapp || "") },
      callbacks: finishUrl ? { finish: finishUrl } : undefined,
      expiry: { unit: "hours", duration: 24 },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.redirect_url) throw new Error(`Midtrans: ${out?.error_messages?.join(", ") || res.status}`);
  return { token: out.token, redirectUrl: out.redirect_url };
}

/** signature_key = SHA512(order_id + status_code + gross_amount + server_key) */
export function validMidtransSignature(n) {
  if (!SERVER_KEY() || !n?.signature_key) return false;
  const expected = createHash("sha512")
    .update(`${n.order_id}${n.status_code}${n.gross_amount}${SERVER_KEY()}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(n.signature_key));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function fetchMidtransStatus(orderId) {
  const res = await fetch(`${API_URL()}/v2/${encodeURIComponent(orderId)}/status`, {
    headers: { Authorization: authHeader(), Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Midtrans status ${res.status}`);
  return res.json();
}

/** Midtrans transaction_status (+ fraud_status) to our payment status. */
export function mapMidtransStatus(s) {
  const t = s?.transaction_status;
  if (t === "settlement") return "lunas";
  if (t === "capture") return s?.fraud_status === "accept" || !s?.fraud_status ? "lunas" : "menunggu";
  if (t === "pending" || t === "authorize") return "menunggu";
  if (t === "expire") return "kedaluwarsa";
  if (t === "cancel") return "batal";
  if (t === "deny" || t === "failure") return "gagal";
  if (t === "refund" || t === "partial_refund" || t === "chargeback") return "batal";
  return "menunggu";
}
