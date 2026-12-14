"use client";

import { useState } from "react";
import themesData from "@/data/themes.json";
import { themeTier } from "@/data/theme-designs";
import ThemeThumbnail from "@/components/invitations/ThemeThumbnail";
import { formatIDR } from "@/lib/utils";

const CATEGORIES = [
  ["Semua", "Semua"],
  ["Lokal", "Nusantara"],
  ["Nasional", "Modern"],
  ["Internasional", "Mancanegara"],
];

/** Compact, keyboard-accessible theme chooser used inside booking forms. */
export default function ThemePicker({ value, onChange, priceOf, listPriceOf, freeLabel }) {
  const [cat, setCat] = useState("Semua");
  const list = themesData.filter((t) => cat === "Semua" || t.category === cat);

  return (
    <div>
      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Kategori tema">
        {CATEGORIES.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={cat === key}
            onClick={() => setCat(key)}
            className={`h-8 shrink-0 rounded-full px-3.5 text-[13px] transition-colors ${
              cat === key ? "bg-navy text-white" : "text-stone hover:bg-sand/60 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="radiogroup"
        aria-label="Tema undangan"
        className="mt-4 grid max-h-[460px] grid-cols-2 gap-3 overflow-y-auto rounded-xl border border-line bg-ivory/60 p-3 sm:grid-cols-3"
      >
        {list.map((t) => {
          const selected = value === t.id;
          const price = priceOf(t);
          const was = listPriceOf?.(t);
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(t.id)}
              className={`rounded-lg bg-white p-2 text-left transition-shadow ${
                selected ? "ring-2 ring-brass" : "ring-1 ring-line hover:ring-ink/25"
              }`}
            >
              <ThemeThumbnail themeId={t.id} className="aspect-[4/5] rounded-md" />
              <span className="mt-2 block truncate font-serif text-[14.5px] text-ink">{t.name}</span>
              <span className="flex items-baseline justify-between gap-2 text-[12px]">
                <span className="text-stone">{themeTier(t)}</span>
                <span className="text-ink">
                  {freeLabel || formatIDR(price)}
                  {!freeLabel && was > price && (
                    <span className="ml-1 text-stone line-through">{formatIDR(was)}</span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
