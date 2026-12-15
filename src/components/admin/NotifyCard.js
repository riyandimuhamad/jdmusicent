"use client";

import { useEffect, useState } from "react";
import { BellRing, CheckCircle2, CircleOff, Loader2, Send, XCircle } from "lucide-react";
import { api } from "@/lib/api";

const RESULT_TEXT = { sent: "Terkirim", off: "Belum diatur" };

function Channel({ label, on, detail }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-line bg-ivory/50 p-4">
      {on ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
      ) : (
        <CircleOff className="mt-0.5 h-5 w-5 shrink-0 text-stone" aria-hidden="true" />
      )}
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink">
          {label} <span className={on ? "text-emerald-700" : "text-stone"}>· {on ? "Aktif" : "Belum diatur"}</span>
        </p>
        <p className="mt-0.5 text-[12.5px] leading-relaxed text-stone">{detail}</p>
      </div>
    </div>
  );
}

/** Shows which admin notification channels are configured and sends a test message. */
export default function NotifyCard() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    api.admin.notifyStatus().then(setStatus, (e) => setError(e.message));
  }, []);

  const test = async () => {
    setSending(true);
    setError("");
    setResult(null);
    try {
      const res = await api.admin.notifyTest();
      setStatus(res);
      setResult(res.result);
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  const anyOn = status && (status.whatsapp || status.webhook);

  return (
    <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm" aria-labelledby="notify-title">
      <div className="flex flex-col gap-3 border-b border-line p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-brass">
            <BellRing className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="notify-title" className="font-serif text-xl font-medium text-ink">Notifikasi Admin</h2>
            <p className="text-sm text-stone">Pesan WhatsApp otomatis setiap ada booking atau pesanan undangan baru.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={test}
          disabled={!anyOn || sending}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          Kirim pesan tes
        </button>
      </div>

      <div className="space-y-4 p-6">
        {!status && !error && <p className="text-sm text-stone">Memeriksa pengaturan…</p>}
        {status && (
          <div className="grid gap-3 md:grid-cols-2">
            <Channel
              label="WhatsApp (Fonnte)"
              on={status.whatsapp}
              detail={
                status.whatsapp
                  ? `Dikirim ke ${status.recipients.join(", ")}.`
                  : "Isi FONNTE_TOKEN dan ADMIN_NOTIFY_WA di pengaturan hosting, lalu deploy ulang."
              }
            />
            <Channel
              label="Webhook"
              on={status.webhook}
              detail={
                status.webhook
                  ? "Data pesanan dikirim ke NOTIFY_WEBHOOK_URL (mis. n8n, Make, atau email)."
                  : "Opsional. Isi NOTIFY_WEBHOOK_URL bila ingin diteruskan ke layanan lain."
              }
            />
          </div>
        )}

        {result && (
          <ul className="space-y-1 text-sm" aria-live="polite">
            {Object.entries(result).map(([k, v]) => (
              <li key={k} className="flex items-center gap-2">
                {v === "sent" ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                ) : v === "off" ? (
                  <CircleOff className="h-4 w-4 text-stone" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-700" aria-hidden="true" />
                )}
                <span className="text-ink">{k === "whatsapp" ? "WhatsApp" : "Webhook"}:</span>
                <span className={v.startsWith("failed") ? "text-red-700" : "text-stone"}>
                  {RESULT_TEXT[v] || `Gagal (${v.replace(/^failed:\s*/, "")})`}
                </span>
              </li>
            ))}
          </ul>
        )}

        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
