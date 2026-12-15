"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SKIP = /^\/(admin|client-portal|invoice)(\/|$)/;

/** Sends one anonymous page view per route change. Honors Do Not Track and Global Privacy Control. */
export default function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || SKIP.test(pathname)) return;
    if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
    const body = JSON.stringify({ p: pathname, r: document.referrer || "" });
    try {
      if (navigator.sendBeacon?.("/api/track", new Blob([body], { type: "text/plain" }))) return;
    } catch {
      /* fall through */
    }
    fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
  }, [pathname]);

  return null;
}
