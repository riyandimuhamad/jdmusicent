"use client";

import { useEffect, useState } from "react";
import { Gift, Loader2 } from "lucide-react";
import { INVITATION_PACKAGES } from "@/data/invitation-packages";
import LIVE_PACKAGES from "@/data/live-music-packages.json";
import { DEFAULT_BUNDLING, normalizeBundling } from "@/lib/pricing/invitation";
import { api } from "@/lib/api";
import { toast } from "@/components/ui/feedback";

const input =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brass focus:ring-2 focus:ring-brass/20";

function titleCase(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/(^|\s)\S/g, (c) => c.toUpperCase());
}

/** Controls how live-music bookings bundle or gift digital invitations. */
export default function BundlingSettingsCard() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.admin.getSettings().then(
      (s) => setForm(normalizeBundling(s)),
      (e) => toast.error(e.message)
    );
  }, []);

  const toggleBonusPkg = (pkgId) => {
    setForm((prev) => {
      const set = new Set(prev.bonusLivePackages || []);
      if (set.has(pkgId)) set.delete(pkgId);
      else set.add(pkgId);
      return { ...prev, bonusLivePackages: [...set] };
    });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const clean = normalizeBundling({
        bundling: {
          ...DEFAULT_BUNDLING,
          ...form,
          bundleDiscount: Number(form.bundleDiscount) || 0,
        },
      });
      await api.admin.updateSettings({ bundling: clean });
      setForm(clean);
      toast.success("Aturan paket bundling disimpan.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm"
      aria-labelledby="bundling-settings-title"
    >
      <div className="flex items-center gap-3 border-b border-line p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brass/15 text-brass-deep">
          <Gift className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="bundling-settings-title" className="font-serif text-xl font-medium text-ink">
            Promo &amp; Paket Bundling (Live Music + Undangan)
          </h2>
          <p className="text-sm text-stone">
            Atur potongan harga undangan saat digabung dengan paket band, serta paket band mana yang gratis undangan.
          </p>
        </div>
      </div>

      {!form ? (
        <p className="p-6 text-sm text-stone">Memuat…</p>
      ) : (
        <form onSubmit={save} className="space-y-6 p-6">
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-ivory/60 p-4">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))}
              className="mt-1 h-4 w-4 accent-[#8F6F2E]"
            />
            <span>
              <span className="block text-sm font-medium text-ink">
                Tampilkan penawaran tambah / klaim undangan digital di halaman Booking Live Music
              </span>
              <span className="mt-0.5 block text-xs text-stone">
                Jika dimatikan, halaman booking live music tidak menawarkan opsi tambahan undangan digital.
              </span>
            </span>
          </label>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="text-[13px] font-medium text-ink">
              Potongan harga bundling undangan (Rp)
              <input
                type="number"
                min={0}
                max={1000000}
                step={1000}
                disabled={!form.enabled}
                className={`${input} mt-1.5 disabled:opacity-50`}
                value={form.bundleDiscount}
                onChange={(e) => setForm((f) => ({ ...f, bundleDiscount: e.target.value }))}
              />
              <span className="mt-1 block text-xs font-normal text-stone">
                Potongan otomatis dari harga satuan undangan bila dipesan bersamaan dengan paket Live Music.
              </span>
            </label>

            <label className="text-[13px] font-medium text-ink">
              Tingkat undangan yang digratiskan pada paket bonus
              <select
                disabled={!form.enabled}
                className={`${input} mt-1.5 disabled:opacity-50`}
                value={form.freeInvitationTier}
                onChange={(e) => setForm((f) => ({ ...f, freeInvitationTier: e.target.value }))}
              >
                {INVITATION_PACKAGES.map((p) => (
                  <option key={p.id} value={p.id}>
                    Paket {p.name} ({p.limits.photos} foto · aktif {p.activeMonths} bln)
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-xs font-normal text-stone">
                Jika klien memilih tingkat di atasnya, klien hanya membayar selisih harganya.
              </span>
            </label>
          </div>

          <fieldset disabled={!form.enabled} className="space-y-2.5 disabled:opacity-50">
            <legend className="text-[13px] font-medium text-ink">
              Paket Live Music yang otomatis mendapat bonus undangan gratis
            </legend>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {LIVE_PACKAGES.map((p) => {
                const checked = (form.bonusLivePackages || []).includes(p.id);
                return (
                  <label
                    key={p.id}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm transition-colors ${
                      checked ? "border-brass bg-ivory text-ink font-medium" : "border-line bg-white text-ink hover:border-ink/30"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBonusPkg(p.id)}
                      className="h-4 w-4 accent-[#8F6F2E]"
                    />
                    <span>{titleCase(p.name)}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
            <p className="text-[12.5px] text-stone">
              Perhitungan harga di halaman Pricelist, Booking, dan server otomatis mengikuti pengaturan ini.
            </p>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Simpan Bundling
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
