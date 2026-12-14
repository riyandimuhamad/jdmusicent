import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json } from "@/server/http";

export const GET = handler(async (request) => {
  await requireAdmin(request);
  return json(await db().listBookings());
});
