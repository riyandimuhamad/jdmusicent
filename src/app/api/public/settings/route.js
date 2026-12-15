import { db } from "@/server/db";
import { handler, json } from "@/server/http";
import { paymentSettings } from "@/server/payments";

/** Prices for the public pages. Bank details stay on the invoice, which needs its own link. */
export const GET = handler(async () => {
  const s = await db().getSettings();
  return json({ liveMusic: s.liveMusic, invitations: s.invitations, payment: { dpPercent: paymentSettings(s).dpPercent } });
});
