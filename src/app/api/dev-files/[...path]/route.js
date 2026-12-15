import { db } from "@/server/db";
import { requireAdmin } from "@/server/guards";

/** Serves files kept by the in-memory dev database. Does nothing in production. */
export async function GET(request, ctx) {
  const backend = process.env.NODE_ENV === "production" ? null : db();
  const { path } = await ctx.params;
  const key = path.join("/");
  // Private files (backups) need an admin session even in dev.
  if (key.startsWith("__private/")) {
    try {
      await requireAdmin(request, { superadmin: true });
    } catch {
      return new Response("Not found", { status: 404 });
    }
  }
  const file = backend?.devFile?.(key);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file.buffer, {
    headers: {
      "Content-Type": file.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=3600",
      ...(key.startsWith("__private/") ? { "Content-Disposition": `attachment; filename="${path.at(-1)}"` } : {}),
    },
  });
}
