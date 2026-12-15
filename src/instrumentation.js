/** Next.js calls this for errors thrown while rendering pages, route handlers and server actions. */
export async function onRequestError(error, request) {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { captureError } = await import("./server/errors");
  await captureError({
    source: "server",
    message: error?.message || String(error),
    stack: error?.stack,
    digest: error?.digest,
    path: request?.path,
  });
}
