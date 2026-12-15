import { normalizeSiteContent } from "@/data/site-content";
import { normalizeBundling } from "@/lib/pricing/invitation";
import { db } from "@/server/db";
import { handler, json } from "@/server/http";
import { paymentSettings } from "@/server/payments";

/** Public settings & site content. Bank details stay private on the HMAC-signed invoice page. */
export const GET = handler(async () => {
  const s = await db().getSettings();
  return json({
    liveMusic: s.liveMusic,
    invitations: s.invitations,
    bundling: normalizeBundling(s),
    payment: { dpPercent: paymentSettings(s).dpPercent },
    content: normalizeSiteContent(s.content),
  });
});
