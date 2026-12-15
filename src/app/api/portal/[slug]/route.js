import { cleanClientFields, finalizeClientPatch, portalClient } from "@/server/clients";
import { hasPortalSession, requirePortal } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";

async function liveClient(slug) {
  const client = typeof slug === "string" && slug.length <= 80 ? await db().getClient(slug) : null;
  if (client?.status === "Diarsipkan") {
    throw new HttpError(410, "Akses ke portal ini sedang ditangguhkan. Silakan hubungi admin.");
  }
  if (!client || client.status === "Nonaktif") {
    throw new HttpError(404, "Portal tidak ditemukan atau belum aktif.");
  }
  return client;
}

/** Without a portal session this only says whether the portal exists (404) or needs the PIN. */
export const GET = handler(async (request, ctx) => {
  const { slug } = await ctx.params;
  const client = await liveClient(slug);
  if (!(await hasPortalSession(request, slug))) return json({ needsPin: true });
  return json({ client: portalClient(client), guests: await db().listGuests(slug) });
});

export const PATCH = handler(async (request, ctx) => {
  const { slug } = await ctx.params;
  const client = await liveClient(slug);
  await requirePortal(request, slug);
  const body = await readJson(request, 100_000);
  // The couple edits names, events, music, gift and gallery; theme, status and PIN stay with the admin.
  // The package and theme stay with the admin; the couple fills in content within the package.
  // The audio file itself is installed by the JD team (licensed); the couple only sends a title and a reference link.
  const { themeId: _themeId, tier: _tier, ...fields } = cleanClientFields(body);
  if (fields.assets) delete fields.assets.bgmUrl;
  await db().updateClient(slug, finalizeClientPatch(client, fields));
  return json({ client: portalClient(await db().getClient(slug)) });
});
