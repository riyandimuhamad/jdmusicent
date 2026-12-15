"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { X, ExternalLink } from "lucide-react";
import themesData from "@/data/themes.json";
import { getThemeDesign } from "@/data/theme-designs";
import {
  allowedFramesForPackage,
  getPackage,
  INVITATION_PACKAGES,
  resolvePortraitFrameId,
} from "@/data/invitation-packages";
import { PackageComparison } from "@/components/invitations/PackagePicker";
import ThemeThumbnail from "@/components/invitations/ThemeThumbnail";
import { api } from "@/lib/api";
import { formatIDR, cn } from "@/lib/utils";
import { PageHeader } from "@/components/site/ui";
import { standalonePrice, listPrice, startingPrice } from "@/lib/pricing/invitation";

const CATEGORIES = [
  ["Semua", "Semua tema"],
  ["Lokal", "Nusantara"],
  ["Nasional", "Modern"],
  ["Internasional", "Mancanegara"],
];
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

// Filter lives in the URL (?kategori=) so Back from a demo or the booking form keeps it.
function Catalog() {
  const params = useSearchParams();
  const rawCategory = params.get("kategori");
  const category = CATEGORIES.some(([v]) => v === rawCategory) ? rawCategory : "Semua";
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
  const [previewId, setPreviewId] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api.getSettings().then(setSettings).catch(() => setSettings(null));
  }, []);

  const list = useMemo(
    () =>
      themesData.filter((t) => category === "Semua" || t.category === category),
    [category]
  );
  const preview = themesData.find((t) => t.id === previewId);

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <title>Katalog undangan digital | JD Music Entertainment</title>

      <PageHeader decor="frame" eyebrow="Undangan digital" title={`${themesData.length} desain undangan, dari ragam budaya Nusantara hingga gaya mancanegara.`}>
        <p>
          Pilih desain yang Anda suka, lalu pilih paketnya. Semua tema bisa dipakai di paket Premium, Eksklusif,
          maupun Luxury, mulai {formatIDR(startingPrice(settings))}.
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
          <a href="#paket" className="text-[13px] text-stone underline underline-offset-4 hover:text-ink">
            Bandingkan paket
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <p className="mb-6 text-sm text-stone">{list.length} tema</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {list.map((theme, i) => {
            const d = getThemeDesign(theme.id);
            return (
              <article key={theme.id} data-reveal style={{ "--reveal-i": i % 4 }} className="group">
                <button
                  type="button"
                  onClick={() => setPreviewId(theme.id)}
                  className="block w-full overflow-hidden rounded-xl shadow-[0_1px_2px_rgba(14,23,38,0.06),0_16px_32px_-18px_rgba(14,23,38,0.35)] ring-1 ring-black/5 transition-transform duration-300 group-hover:-translate-y-1"
                  // Same action as the "Pratinjau" button below, which is the one keyboard and screen reader users get.
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <ThemeThumbnail themeId={theme.id} className="aspect-[3/4.3] w-full" />
                </button>
                <div className="mt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="truncate font-serif text-[17px] font-medium">{theme.name}</h2>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-stone">{d.region || theme.vibe.split(",").slice(0, 2).join(" ·")}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewId(theme.id)}
                      className="h-9 flex-1 rounded-full border border-line bg-white text-[13px] font-medium transition-colors hover:border-ink/30"
                    >
                      Pratinjau<span className="sr-only"> tema {theme.name}</span>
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

        <section id="paket" className="scroll-mt-32 pt-24">
          <p className="text-[12px] font-semibold uppercase tracking-[0.25em] text-brass-deep">Paket undangan</p>
          <h2 className="mt-3 max-w-2xl font-serif text-[30px] leading-tight sm:text-[36px]">
            Satu desain, tiga pilihan paket.
          </h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-stone">
            Premium berisi semua yang wajib ada. Eksklusif lebih personal dengan kisah, video, dan sesi tamu. Luxury
            dikerjakan tim JD dari awal sampai siap dibagikan, dengan sampul pembuka paling istimewa.
          </p>
          <div className="mt-8">
            <PackageComparison
              priceOf={(id) => standalonePrice(id, settings)}
              listPriceOf={(id) => listPrice(id, settings)}
              highlight="eksklusif"
            />
          </div>
          <p className="mt-3 text-[12.5px] text-stone">
            Masa aktif dihitung sejak undangan ditayangkan. Lebih hemat bila digabung dengan paket live music.
          </p>
        </section>
      </div>

      {preview && <PreviewDialog theme={preview} settings={settings} onClose={() => setPreviewId(null)} />}
    </div>
  );
}

function PreviewDialog({ theme, settings, onClose }) {
  const d = getThemeDesign(theme.id);
  const [pkgId, setPkgId] = useState("eksklusif");
  const [frameId, setFrameId] = useState("auto");
  const pkg = getPackage(pkgId);
  const activeFrame = resolvePortraitFrameId(frameId, pkg.id);
  const availableFrames = allowedFramesForPackage(pkg.id);
  const price = standalonePrice(pkg.id, settings);
  const was = listPrice(pkg.id, settings);
  const frameQuery = activeFrame !== "auto" ? `&bingkai=${activeFrame}` : "";
  const demoUrl = `/demo/${theme.id}?to=Tamu+Undangan&paket=${pkg.id}${frameQuery}`;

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
            <iframe key={pkg.id} src={demoUrl} title={`Demo ${theme.name} paket ${pkg.name}`} className="h-full w-full rounded-[27px] border-0 bg-white" />
          </div>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto p-6 sm:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-brass-deep">
            {theme.category === "Lokal" ? "Nusantara" : theme.category === "Nasional" ? "Modern" : "Mancanegara"}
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
            <p className="text-xs text-stone">Lihat demo sebagai paket</p>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-full bg-sand p-1" role="radiogroup" aria-label="Paket demo">
              {INVITATION_PACKAGES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={pkg.id === p.id}
                  onClick={() => setPkgId(p.id)}
                  className={cn(
                    "h-8 rounded-full text-[12.5px] transition-colors",
                    pkg.id === p.id ? "bg-white text-ink shadow-sm" : "text-ink/60 hover:text-ink"
                  )}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[12.5px] text-stone">
              {pkg.coverLabel} · {pkg.frameLabel.toLowerCase()} · {pkg.limits.photos} foto · aktif {pkg.activeMonths} bulan
            </p>
            {pkg.features.customFrame && (
              <div className="mt-3">
                <p className="text-xs text-stone">Coba bentuk bingkai foto mempelai</p>
                <div
                  className="mt-1.5 flex flex-wrap gap-1.5"
                  role="radiogroup"
                  aria-label="Bingkai foto demo"
                >
                  {availableFrames.map((f) => {
                    const selected = activeFrame === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setFrameId(f.id)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[11.5px] transition-colors",
                          selected
                            ? "border-brass bg-ivory font-medium text-ink"
                            : "border-line bg-white text-stone hover:border-ink/30 hover:text-ink"
                        )}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-serif text-3xl">{formatIDR(price)}</span>
              {was > price && <span className="text-sm text-stone line-through">{formatIDR(was)}</span>}
            </div>
            <p className="mt-1 text-xs text-stone">Lebih hemat bila digabung dengan paket live music.</p>
          </div>

          <div className="mt-auto flex flex-col gap-2 pt-8">
            <Link href={`/undangan/booking?themeId=${theme.id}&paket=${pkg.id}${frameQuery}`} className="flex h-12 items-center justify-center rounded-full bg-ink text-sm font-medium text-white hover:bg-navy-soft">
              Pilih tema ini
            </Link>
            <a href={demoUrl} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-white text-sm font-medium hover:border-ink/30">
              Buka demo layar penuh <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
