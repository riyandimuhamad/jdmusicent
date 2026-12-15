/** Sends a browser error to /api/errors once per page load per message. Never throws. */
const sent = new Set();

export function reportError(error, extra = {}) {
  try {
    const message = String(error?.message || error || "").slice(0, 1000);
    if (!message || sent.has(message) || sent.size > 20) return;
    sent.add(message);
    const body = JSON.stringify({
      message,
      stack: String(error?.stack || "").slice(0, 4000),
      path: window.location.pathname,
      digest: error?.digest || extra.digest,
    });
    if (navigator.sendBeacon?.("/api/errors", new Blob([body], { type: "text/plain" }))) return;
    fetch("/api/errors", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
  } catch {
    /* ignore */
  }
}
