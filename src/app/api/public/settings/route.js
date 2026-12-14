import { db } from "@/server/db";
import { handler, json } from "@/server/http";

export const GET = handler(async () => json(await db().getSettings()));
