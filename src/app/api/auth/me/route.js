import { requireAdmin } from "@/server/guards";
import { handler, json } from "@/server/http";

export const GET = handler(async (request) => json({ user: await requireAdmin(request) }));
