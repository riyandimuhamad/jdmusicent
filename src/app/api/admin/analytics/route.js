import { requireAdmin } from "@/server/guards";
import { handler, json } from "@/server/http";
import { report } from "@/server/analytics";

export const GET = handler(async (request) => {
  await requireAdmin(request);
  const days = Number(new URL(request.url).searchParams.get("days"));
  return json(await report([7, 30, 90].includes(days) ? days : 30));
});
