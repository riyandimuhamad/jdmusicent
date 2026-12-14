"use client";

import { useEffect } from "react";
import { formatIDR } from "@/lib/utils";
import { titleCase } from "@/components/landing/PackagesSection";

export default function DetailsModal({ isOpen, pkg, onClose, onBook }) {
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !pkg) return null;
  const spec = pkg.specifications || {};

  const rows = [
    ["Personel", (spec.personnel || []).join(", ")],
    ["Alat musik", (spec.equipment || []).join(", ")],
    ["Tata suara", pkg.soundSystem],
    ["Durasi", pkg.duration],
    ["Wilayah", spec.area],
    ["Kebutuhan listrik", spec.technicalRiders],
  ].filter(([, v]) => v);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="pkg-title">
      <button type="button" aria-label="Tutup" onClick={onClose} className="absolute inset-0 bg-navy/60 backdrop-blur-[2px]" />
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-7 text-ink shadow-2xl sm:mx-4 sm:rounded-2xl sm:p-9">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full px-3 py-1 text-[13px] text-stone hover:bg-ivory hover:text-ink"
        >
          Tutup
        </button>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass-deep">Spesifikasi paket</p>
        <h2 id="pkg-title" className="mt-3 pr-16 font-serif text-[30px] font-medium leading-tight">
          {titleCase(pkg.name)}
        </h2>
        <p className="mt-2 text-[15px] text-stone">{pkg.tagline}</p>

        <dl className="mt-7 divide-y divide-line border-y border-line">
          {rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-[150px_1fr] sm:gap-4">
              <dt className="text-[13px] text-stone">{k}</dt>
              <dd className="text-[14.5px]">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-serif text-[26px] leading-tight">{formatIDR(pkg.price)}</p>
            <p className="text-[13px] text-stone">per acara</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onBook(pkg);
              onClose();
            }}
            className="rounded-full bg-brass px-7 py-3 text-[14px] font-medium text-navy hover:bg-[#c9a35b]"
          >
            Booking paket ini
          </button>
        </div>
      </div>
    </div>
  );
}
