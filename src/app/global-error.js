"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/report-error";

/** Last resort when the root layout itself fails: no site styles can be assumed here. */
export default function GlobalError({ error, reset }) {
  useEffect(() => {
    reportError(error);
  }, [error]);

  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#F7F4EE", color: "#0E1726" }}>
        <main style={{ maxWidth: 560, margin: "0 auto", padding: "96px 20px" }}>
          <h1 style={{ fontSize: 30, fontWeight: 500 }}>Maaf, situs sedang mengalami kendala.</h1>
          <p style={{ lineHeight: 1.6, color: "#5E6573" }}>Tim kami sudah menerima laporan otomatis. Silakan coba lagi sebentar lagi.</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ marginTop: 16, padding: "12px 24px", borderRadius: 999, border: 0, background: "#0B1324", color: "#fff", fontSize: 15, cursor: "pointer" }}
          >
            Coba lagi
          </button>
        </main>
      </body>
    </html>
  );
}
