import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json } from "@/server/http";

export const GET = handler(async (request) => {
  await requireAdmin(request);
  const clientId = request.nextUrl.searchParams.get("clientId") || undefined;
  return json(await db().listGuests(clientId));
});
