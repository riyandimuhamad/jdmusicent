"use client";

import { useState } from "react";
import { CreditCard, Loader2, MessageCircle, Printer } from "lucide-react";
import { api } from "@/lib/api";

const rp = (n) => `Rp${Number(n || 0).toLocaleString("id-ID")}`;

export default function InvoiceActions({ bookingId, token, canPayDp, canPayRest, dpOutstanding, remaining, waText, wa }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pay = async (kind) => {
    setBusy(true);
    setError("");
    try {
      const { redirectUrl } = await api.payInvoice(bookingId, token, kind);
      window.location.assign(redirectUrl);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  const btn =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-60";

  return (
    <div className="print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        {canPayDp && (
          <button type="button" onClick={() => pay("dp")} disabled={busy} className={`${btn} bg-navy text-white hover:bg-navy-soft`}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CreditCard className="h-4 w-4" aria-hidden="true" />}
            Bayar DP {rp(dpOutstanding)}
          </button>
        )}
        {canPayRest && (
          <button type="button" onClick={() => pay("pelunasan")} disabled={busy} className={`${btn} bg-navy text-white hover:bg-navy-soft`}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CreditCard className="h-4 w-4" aria-hidden="true" />}
            Lunasi {rp(remaining)}
          </button>
        )}
        <a
          href={`https://wa.me/${wa}?text=${encodeURIComponent(waText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} border border-line bg-white text-ink hover:border-brass`}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Konfirmasi lewat WhatsApp
        </a>
        <button type="button" onClick={() => window.print()} className={`${btn} border border-line bg-white text-ink hover:border-brass`}>
          <Printer className="h-4 w-4" aria-hidden="true" />
          Cetak / simpan PDF
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
