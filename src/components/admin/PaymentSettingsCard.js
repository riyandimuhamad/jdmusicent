"use client";

import { useEffect, useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "@/components/ui/feedback";

const DEFAULTS = { dpPercent: 30, dueDays: 7, bankName: "", bankAccount: "", bankHolder: "", note: "" };
const input =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brass focus:ring-2 focus:ring-brass/20";

/** DP percentage, DP due days and the bank account printed on invoices. */
export default function PaymentSettingsCard() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.admin.getSettings().then(
      (s) => setForm({ ...DEFAULTS, ...(s.payment || {}) }),
      (e) => toast.error(e.message)
    );
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.admin.updateSettings({ payment: { ...form, dpPercent: Number(form.dpPercent), dueDays: Number(form.dueDays) } });
      toast.success("Pengaturan pembayaran disimpan.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm" aria-labelledby="pay-settings-title">
      <div className="flex items-center gap-3 border-b border-line p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-brass">
          <CreditCard className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="pay-settings-title" className="font-serif text-xl font-medium text-ink">Pembayaran & Invoice</h2>
          <p className="text-sm text-stone">Besaran DP dan rekening tujuan yang tercetak di invoice klien.</p>
        </div>
      </div>
      {!form ? (
        <p className="p-6 text-sm text-stone">Memuat…</p>
      ) : (
        <form onSubmit={save} className="grid gap-4 p-6 md:grid-cols-3">
          <label className="text-[13px] font-medium text-ink">
            DP (%)
            <input type="number" min={10} max={100} required className={`${input} mt-1.5`} value={form.dpPercent} onChange={set("dpPercent")} />
          </label>
          <label className="text-[13px] font-medium text-ink">
            Batas bayar DP (hari)
            <input type="number" min={1} max={60} required className={`${input} mt-1.5`} value={form.dueDays} onChange={set("dueDays")} />
          </label>
          <div className="hidden md:block" />
          <label className="text-[13px] font-medium text-ink">
            Bank / e-wallet
            <input className={`${input} mt-1.5`} maxLength={60} placeholder="mis. BCA" value={form.bankName} onChange={set("bankName")} />
          </label>
          <label className="text-[13px] font-medium text-ink">
            Nomor rekening
            <input className={`${input} mt-1.5`} inputMode="numeric" maxLength={40} value={form.bankAccount} onChange={set("bankAccount")} />
          </label>
          <label className="text-[13px] font-medium text-ink">
            Atas nama
            <input className={`${input} mt-1.5`} maxLength={80} value={form.bankHolder} onChange={set("bankHolder")} />
          </label>
          <label className="text-[13px] font-medium text-ink md:col-span-3">
            Catatan di invoice (opsional)
            <textarea rows={2} maxLength={400} className={`${input} mt-1.5 resize-none`} placeholder="mis. Pembatalan kurang dari 14 hari sebelum acara, DP tidak dapat dikembalikan." value={form.note} onChange={set("note")} />
          </label>
          <p className="text-[12.5px] leading-relaxed text-stone md:col-span-2">
            Pembayaran online lewat Midtrans aktif bila <code>MIDTRANS_SERVER_KEY</code> diisi di hosting. Persentase DP
            di atas otomatis diperbarui di halaman Beranda, Pricelist, Booking, dan Invoice klien.
          </p>
          <div className="flex items-end justify-end">
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Simpan
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
