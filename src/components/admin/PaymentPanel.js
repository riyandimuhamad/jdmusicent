"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Loader2, MessageCircle, Plus, Trash2, Undo2, Wallet } from "lucide-react";
import { api } from "@/lib/api";
import { confirmDialog, toast } from "@/components/ui/feedback";
import { useAuth } from "@/components/admin/AuthContext";

const rp = (n) => `Rp${Number(n || 0).toLocaleString("id-ID")}`;
const STATE = {
  belum: { label: "Belum bayar", cls: "bg-sand/60 text-ink" },
  sebagian: { label: "Dibayar sebagian", cls: "bg-amber-100 text-amber-900" },
  dp: { label: "DP diterima", cls: "bg-sky-100 text-sky-900" },
  lunas: { label: "Lunas", cls: "bg-emerald-100 text-emerald-900" },
};
const KIND = { dp: "DP", pelunasan: "Pelunasan", lainnya: "Lainnya" };
const METHOD = { transfer: "Transfer", tunai: "Tunai", midtrans: "Midtrans" };
const STATUS = { lunas: "Diterima", menunggu: "Menunggu", gagal: "Gagal", kedaluwarsa: "Kedaluwarsa", batal: "Dibatalkan" };

const today = () => new Date().toISOString().slice(0, 10);
const field =
  "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brass focus:ring-2 focus:ring-brass/20";

/** Payments for one booking: summary, history, record a payment, share the invoice link. */
export default function PaymentPanel({ booking, onChanged }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ kind: "dp", amount: "", method: "transfer", paidAt: today(), note: "" });

  const load = useCallback(async () => {
    try {
      setData(await api.admin.getPayments(booking.id));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [booking.id]);

  useEffect(() => {
    api.admin.getPayments(booking.id).then(setData, (e) => setError(e.message));
  }, [booking.id]);

  const invoiceUrl = data ? `${window.location.origin}${data.invoicePath}` : "";

  const startAdd = () => {
    const s = data.summary;
    const kind = s.dpOutstanding >= 1000 ? "dp" : "pelunasan";
    setForm({ kind, amount: String(kind === "dp" ? s.dpOutstanding : s.remaining), method: "transfer", paidAt: today(), note: "" });
    setAdding(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      setData(await api.admin.addPayment(booking.id, { ...form, amount: Number(String(form.amount).replace(/\D/g, "")) }));
      setAdding(false);
      toast.success("Pembayaran dicatat.");
      onChanged?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const cancel = async (p) => {
    const undo = p.status === "batal";
    if (
      !undo &&
      !(await confirmDialog({
        title: "Batalkan pembayaran ini?",
        message: `${KIND[p.kind]} ${rp(p.amount)} tidak lagi dihitung sebagai dibayar. Catatannya tetap tersimpan.`,
        confirmLabel: "Batalkan",
        tone: "danger",
      }))
    )
      return;
    try {
      await api.admin.updatePayment(p.id, undo ? "lunas" : "batal");
      await load();
      onChanged?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (p) => {
    if (!(await confirmDialog({ title: "Hapus catatan pembayaran?", message: "Catatan dihapus permanen.", confirmLabel: "Hapus", tone: "danger" }))) return;
    try {
      await api.admin.deletePayment(p.id);
      await load();
      onChanged?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(invoiceUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Tidak bisa menyalin otomatis. Buka invoice lalu salin alamatnya.");
    }
  };

  const waLink = () => {
    const s = data.summary;
    const phone = String(booking.whatsapp || "").replace(/\D/g, "").replace(/^0/, "62");
    const text = [
      `Halo ${booking.name}, terima kasih sudah memesan JD Music Entertainment.`,
      "",
      `Berikut invoice ${data.invoiceNo}:`,
      invoiceUrl,
      "",
      `Total: ${rp(s.total)}`,
      s.dpOutstanding > 0 ? `DP ${s.dpPercent}%: ${rp(s.dp)}` : `Sisa tagihan: ${rp(s.remaining)}`,
      "",
      "Tanggal acara dikunci setelah DP kami terima. Terima kasih 🙏",
    ].join("\n");
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  };

  if (error) return <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>;
  if (!data) return <p className="rounded-2xl border border-line p-4 text-sm text-stone">Memuat pembayaran…</p>;

  const s = data.summary;
  const st = STATE[s.state];

  return (
    <section className="rounded-2xl border border-line bg-white p-4" aria-labelledby="pay-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-brass-deep" aria-hidden="true" />
          <h3 id="pay-title" className="text-xs font-bold uppercase tracking-wider text-stone">Pembayaran</h3>
          <span className="font-mono text-[11px] text-stone">{data.invoiceNo}</span>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${st.cls}`}>{st.label}</span>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm sm:grid-cols-4">
        {[
          ["Total", rp(s.total)],
          [`DP ${s.dpPercent}%`, rp(s.dp)],
          ["Dibayar", rp(s.paid)],
          ["Sisa", rp(s.remaining)],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-[11.5px] text-stone">{k}</dt>
            <dd className="font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      {data.payments.length > 0 && (
        <ul className="mt-3 divide-y divide-line/70 border-y border-line/70 text-sm">
          {data.payments.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2 py-2">
              <span className="min-w-0">
                <span className={p.status === "lunas" ? "font-medium text-ink" : "text-stone line-through"}>
                  {KIND[p.kind]} · {rp(p.amount)}
                </span>
                <span className="block truncate text-[11.5px] text-stone">
                  {METHOD[p.method]} · {STATUS[p.status]}
                  {p.paidAt ? ` · ${new Date(p.paidAt).toLocaleDateString("id-ID")}` : ""}
                  {p.note ? ` · ${p.note}` : ""}
                </span>
              </span>
              {p.method !== "midtrans" && (
                <span className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => cancel(p)}
                    className="rounded-lg p-1.5 text-stone hover:bg-ivory hover:text-ink"
                    aria-label={p.status === "batal" ? `Pulihkan ${KIND[p.kind]} ${rp(p.amount)}` : `Batalkan ${KIND[p.kind]} ${rp(p.amount)}`}
                    title={p.status === "batal" ? "Pulihkan" : "Batalkan"}
                  >
                    <Undo2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {user?.role === "superadmin" && (
                    <button
                      type="button"
                      onClick={() => remove(p)}
                      className="rounded-lg p-1.5 text-stone hover:bg-red-50 hover:text-red-700"
                      aria-label={`Hapus catatan ${KIND[p.kind]} ${rp(p.amount)}`}
                      title="Hapus"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {adding ? (
        <form onSubmit={save} className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-ivory/60 p-3">
          <label className="text-[11.5px] text-stone">
            Jenis
            <select className={field} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
              <option value="dp">DP</option>
              <option value="pelunasan">Pelunasan</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </label>
          <label className="text-[11.5px] text-stone">
            Nominal (Rp)
            <input
              className={field}
              inputMode="numeric"
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value.replace(/[^\d]/g, "") })}
            />
          </label>
          <label className="text-[11.5px] text-stone">
            Cara bayar
            <select className={field} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
              <option value="transfer">Transfer bank</option>
              <option value="tunai">Tunai</option>
            </select>
          </label>
          <label className="text-[11.5px] text-stone">
            Tanggal diterima
            <input type="date" className={field} required value={form.paidAt} onChange={(e) => setForm({ ...form, paidAt: e.target.value })} />
          </label>
          <label className="col-span-2 text-[11.5px] text-stone">
            Catatan (opsional)
            <input className={field} maxLength={300} value={form.note} placeholder="mis. BCA a.n. Andi, 14.20" onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </label>
          <div className="col-span-2 flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setAdding(false)} className="rounded-full border border-line px-4 py-2 text-sm text-ink hover:bg-white">
              Batal
            </button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Simpan
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {s.remaining > 0 && (
            <button type="button" onClick={startAdd} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-2 text-[13px] font-medium text-white hover:bg-navy-soft">
              <Plus className="h-4 w-4" aria-hidden="true" /> Catat pembayaran
            </button>
          )}
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[13px] font-medium text-ink hover:border-brass">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Kirim invoice
          </a>
          <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[13px] font-medium text-ink hover:border-brass">
            {copied ? <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "Tersalin" : "Salin tautan"}
          </button>
          <a href={data.invoicePath} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[13px] font-medium text-ink hover:border-brass">
            <ExternalLink className="h-4 w-4" aria-hidden="true" /> Buka invoice
          </a>
        </div>
      )}
      {!data.bankReady && (
        <p className="mt-3 text-[12px] text-stone">
          Nomor rekening belum diisi di Pengaturan, jadi invoice meminta klien menunggu rekening dari admin.
        </p>
      )}
    </section>
  );
}
