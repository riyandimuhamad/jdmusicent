"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { X, ExternalLink } from "lucide-react";
import themesData from "@/data/themes.json";
import { getThemeDesign, themeTier } from "@/data/theme-designs";
import ThemeThumbnail, { allThemeFontsHref } from "@/components/invitations/ThemeThumbnail";
import { mockDb } from "@/lib/supabase";
import { formatIDR, cn } from "@/lib/utils";
import { PageHeader } from "@/components/site/ui";
import { standalonePrice, listPrice, discountPercent } from "@/lib/invitation-pricing";

const CATEGORIES = [
  ["Semua", "Semua tema"],
  ["Lokal", "Nusantara"],
  ["Nasional", "Modern"],
  ["Internasional", "Mancanegara"],
];
const TIERS = ["Semua", "Premium", "Eksklusif", "Luxury"];
const TIER_NOTE = {
  Premium: "Sampul geser",
  Eksklusif: "Sampul gerbang terbuka",
  Luxury: "Sampul amplop bersegel",
};
/** Honest framing of what the ornaments are (and are not). */
const CULTURE_NOTE = {
  Lokal:
    "Ornamen digambar ulang secara sederhana sebagai penghormatan pada budaya asalnya, bukan salinan motif pusaka atau sakral. Untuk prosesi adat, ikuti arahan keluarga dan tetua adat.",
  Nasional: "Gaya modern tanpa rujukan adat tertentu, bebas dipadukan dengan budaya keluarga mana pun.",
  Internasional:
    "Terinspirasi gaya visual negara asalnya; tidak mewakili upacara atau adat pernikahan setempat.",
};
const FEATURES = ["Nama tamu personal", "RSVP & buku ucapan", "Galeri foto", "Amplop digital", "Peta & simpan tanggal", "Musik latar"];

export default function UndanganPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ivory" />}>
      <Catalog />
    </Suspense>
  );
}

// Filter lives in the URL (?kategori=&tier=) so Back from a demo or the booking form keeps it.
function Catalog() {
  const params = useSearchParams();
  const rawCategory = params.get("kategori");
  const rawTier = params.get("tier");
  const category = CATEGORIES.some(([v]) => v === rawCategory) ? rawCategory : "Semua";
  const tier = TIERS.includes(rawTier) ? rawTier : "Semua";
  const setFilter = useCallback(
    (key, value) => {
      const next = new URLSearchParams(params.toString());
      if (value === "Semua") next.delete(key);
      else next.set(key, value);
      const qs = next.toString();
      window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
    },
    [params]
  );
  const setCategory = (v) => setFilter("kategori", v);
  const setTier = (v) => setFilter("tier", v);
  const [previewId, setPreviewId] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    mockDb.getSettings().then(setSettings).catch(() => setSettings(null));
  }, []);

  const list = useMemo(
    () =>
      themesData.filter(
        (t) => (category === "Semua" || t.category === category) && (tier === "Semua" || themeTier(t) === tier)
      ),
    [category, tier]
  );
  const preview = themesData.find((t) => t.id === previewId);

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <link rel="stylesheet" href={allThemeFontsHref()} precedence="default" />
      <title>Katalog undangan digital | JD Music Entertainment</title>

      <PageHeader eyebrow="Undangan digital" title={`${themesData.length} desain undangan, dari ragam budaya Nusantara hingga gaya mancanegara.`}>
        <p>
          Setiap tema punya ornamen, tipografi, dan sampul pembuka sendiri. Data Anda dimasukkan oleh tim kami, lalu
          tautan siap dibagikan ke setiap tamu dengan nama masing-masing.
        </p>
        <p className="mt-4 text-[14px] text-slate-400">{FEATURES.join(" · ")}</p>
      </PageHeader>

      <div className="sticky top-[60px] z-30 border-b border-line bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="Kategori">
            {CATEGORIES.map(([value, label]) => {
              const count = value === "Semua" ? themesData.length : themesData.filter((t) => t.category === value).length;
              return (
                <button
                  key={value}
                  role="tab"
                  aria-selected={category === value}
                  onClick={() => setCategory(value)}
                  className={cn(
                    "h-9 shrink-0 rounded-full px-4 text-[13px] transition-colors",
                    category === value ? "bg-ink text-white" : "text-ink/70 hover:bg-sand"
                  )}
                >
                  {label} <span className="ml-1 tabular-nums opacity-60">{count}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone">Kelas</span>
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value)}
              className="h-9 rounded-full border border-line bg-white px-3 text-[13px] text-ink outline-none focus:border-brass"
              aria-label="Kelas tema"
            >
              {TIERS.map((t) => (
                <option key={t} value={t}>
                  {t === "Semua" ? "Semua kelas" : t}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <p className="mb-6 text-sm text-stone">{list.length} tema</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {list.map((theme) => {
            const d = getThemeDesign(theme.id);
            const t = themeTier(theme);
            const price = standalonePrice(theme, settings);
            const off = discountPercent(theme, settings);
            return (
              <article key={theme.id} className="group">
                <button
                  type="button"
                  onClick={() => setPreviewId(theme.id)}
                  className="block w-full overflow-hidden rounded-xl shadow-[0_1px_2px_rgba(14,23,38,0.06),0_16px_32px_-18px_rgba(14,23,38,0.35)] ring-1 ring-black/5 transition-transform duration-300 group-hover:-translate-y-1"
                  aria-label={`Pratinjau tema ${theme.name}`}
                >
                  <ThemeThumbnail themeId={theme.id} className="aspect-[3/4.3] w-full" />
                </button>
                <div className="mt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="truncate font-serif text-[17px] font-medium">{theme.name}</h2>
                    <span className="shrink-0 text-[11px] uppercase tracking-wider text-brass-deep">{t}</span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-stone">{d.region || theme.vibe.split(",").slice(0, 2).join(" ·")}</p>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-[15px] font-semibold">{formatIDR(price)}</span>
                    {off > 0 && <span className="text-xs text-stone line-through">{formatIDR(listPrice(theme, settings))}</span>}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewId(theme.id)}
                      className="h-9 flex-1 rounded-full border border-line bg-white text-[13px] font-medium transition-colors hover:border-ink/30"
                    >
                      Pratinjau
                    </button>
                    <Link
                      href={`/undangan/booking?themeId=${theme.id}`}
                      className="flex h-9 flex-1 items-center justify-center rounded-full bg-ink text-[13px] font-medium text-white transition-colors hover:bg-navy-soft"
                    >
                      Pilih
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {list.length === 0 && <p className="py-20 text-center text-stone">Belum ada tema untuk filter ini.</p>}
      </main>

      {preview && <PreviewDialog theme={preview} settings={settings} onClose={() => setPreviewId(null)} />}
    </div>
  );
}

function PreviewDialog({ theme, settings, onClose }) {
  const d = getThemeDesign(theme.id);
  const t = themeTier(theme);
  const off = discountPercent(theme, settings);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    const onMessage = (e) => e.origin === window.location.origin && e.data?.type === "jd-preview-close" && onClose();
    document.addEventListener("keydown", onKey);
    window.addEventListener("message", onMessage);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("message", onMessage);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Pratinjau ${theme.name}`}>
      <div
        className="relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl bg-ivory text-ink shadow-2xl sm:rounded-2xl md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" onClick={onClose} aria-label="Tutup" autoFocus className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow">
          <X className="h-4 w-4" />
        </button>

        <div className="flex shrink-0 items-center justify-center bg-sand px-6 py-6 md:w-[52%] md:py-8">
          <div className="relative h-[58vh] max-h-[640px] w-[300px] overflow-hidden rounded-[34px] border-[7px] border-ink bg-ink shadow-xl md:h-[620px]">
            <iframe src={`/demo/${theme.id}?to=Tamu+Undangan`} title={`Demo ${theme.name}`} className="h-full w-full rounded-[27px] border-0 bg-white" />
          </div>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto p-6 sm:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-brass-deep">
            {t} · {TIER_NOTE[t]}
          </p>
          <h3 className="mt-2 font-serif text-3xl font-medium">{theme.name}</h3>
          {d.region && <p className="mt-1 text-sm text-stone">{d.region}</p>}
          <p className="mt-5 text-[15px] leading-relaxed text-ink/80">{theme.description}</p>
          <p className="mt-4 border-l-2 border-line pl-3 text-[12.5px] leading-relaxed text-stone">
            {CULTURE_NOTE[theme.category]}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-line py-5 text-sm">
            <div>
              <dt className="text-xs text-stone">Tipografi</dt>
              <dd className="mt-1">{d.fonts.heading} · {d.fonts.script}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone">Palet</dt>
              <dd className="mt-1.5 flex gap-1.5">
                {[d.palette.bg, d.palette.surface, d.palette.accent, d.palette.accent2, d.palette.ink].map((c, i) => (
                  <span key={i} className="h-5 w-5 rounded-full ring-1 ring-black/10" style={{ background: c }} title={c} />
                ))}
              </dd>
            </div>
          </dl>

          <div className="mt-5">
            <p className="text-xs text-stone">Harga undangan saja</p>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="font-serif text-3xl">{formatIDR(standalonePrice(theme, settings))}</span>
              {off > 0 && (
                <>
                  <span className="text-sm text-stone line-through">{formatIDR(listPrice(theme, settings))}</span>
                  <span className="text-xs font-semibold text-brass-deep">Hemat {off}%</span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-stone">Lebih hemat bila digabung dengan paket live music.</p>
          </div>

          <div className="mt-auto flex flex-col gap-2 pt-8">
            <Link href={`/undangan/booking?themeId=${theme.id}`} className="flex h-12 items-center justify-center rounded-full bg-ink text-sm font-medium text-white hover:bg-navy-soft">
              Pilih tema ini
            </Link>
            <a href={`/demo/${theme.id}?to=Tamu+Undangan`} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-white text-sm font-medium hover:border-ink/30">
              Buka demo layar penuh <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
