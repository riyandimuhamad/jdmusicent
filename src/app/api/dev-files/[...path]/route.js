import { db } from "@/server/db";

/** Serves photos uploaded to the in-memory dev database. Does nothing in production. */
export async function GET(_request, ctx) {
  const backend = process.env.NODE_ENV === "production" ? null : db();
  const { path } = await ctx.params;
  const file = backend?.devFile?.(path.join("/"));
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file.buffer, {
    headers: { "Content-Type": file.contentType, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" },
  });
}
