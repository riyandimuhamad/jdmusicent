"use client";

import { Check, Minus } from "lucide-react";
import { COMPARISON, INVITATION_PACKAGES } from "@/data/invitation-packages";
import { formatIDR } from "@/lib/utils";

/**
 * Radio cards for the three invitation packages.
 * `priceOf(id)` and `listPriceOf(id)` let each form apply its own pricing (standalone, bundled, bonus).
 */
export default function PackagePicker({ value, onChange, priceOf, listPriceOf, priceNote }) {
  return (
    <div role="radiogroup" aria-label="Paket undangan" className="grid gap-3 sm:grid-cols-3">
      {INVITATION_PACKAGES.map((p) => {
        const selected = value === p.id;
        const price = priceOf(p.id);
        const was = listPriceOf?.(p.id);
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(p.id)}
            className={`relative flex flex-col rounded-xl border bg-white p-4 text-left transition-all duration-300 ${
              selected ? "border-brass shadow-[0_10px_30px_-18px_rgba(143,111,46,0.7)] ring-1 ring-brass" : "border-line hover:border-ink/30"
            }`}
          >
            {p.popular && (
              <span className="absolute -top-2.5 left-4 rounded-full bg-brass px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-white">
                Paling dipilih
              </span>
            )}
            <span className="font-serif text-[19px] text-ink">{p.name}</span>
            <span className="mt-1 text-[12.5px] leading-snug text-stone">{p.tagline}</span>
            <span className="mt-3 flex flex-wrap items-baseline gap-x-2">
              <span className="text-[16px] font-semibold text-ink">{price === 0 ? "Gratis" : formatIDR(price)}</span>
              {was > price && <span className="text-[12px] text-stone line-through">{formatIDR(was)}</span>}
            </span>
            {priceNote && <span className="mt-0.5 text-[11.5px] text-stone">{priceNote(p.id)}</span>}
            <ul className="mt-3 space-y-1 text-[12.5px] text-ink/80">
              <li>{p.coverLabel}</li>
              <li>{p.limits.photos} foto galeri</li>
              <li>{p.limits.accounts} rekening amplop digital</li>
              <li>Aktif {p.activeMonths} bulan</li>
            </ul>
          </button>
        );
      })}
    </div>
  );
}

/** Full feature comparison, for the catalogue and the pricelist. */
export function PackageComparison({ priceOf, listPriceOf, highlight }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[620px] border-collapse text-left text-[13.5px]">
        <thead>
          <tr className="border-b border-line">
            <th className="w-[38%] p-4 align-bottom font-normal text-stone">Isi paket</th>
            {INVITATION_PACKAGES.map((p) => (
              <th key={p.id} className={`p-4 align-bottom ${highlight === p.id ? "bg-sand/50" : ""}`}>
                {p.popular && <span className="mb-1 block text-[10.5px] font-semibold uppercase tracking-wider text-brass-deep">Paling dipilih</span>}
                <span className="block font-serif text-[18px] font-medium text-ink">{p.name}</span>
                {priceOf && (
                  <span className="mt-1 block">
                    <span className="font-semibold text-ink">{formatIDR(priceOf(p.id))}</span>
                    {listPriceOf && listPriceOf(p.id) > priceOf(p.id) && (
                      <span className="ml-1.5 text-[12px] font-normal text-stone line-through">{formatIDR(listPriceOf(p.id))}</span>
                    )}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARISON.map((row) => (
            <tr key={row.label} className="border-b border-line last:border-0">
              <td className="p-4 text-ink/80">{row.label}</td>
              {INVITATION_PACKAGES.map((p) => {
                const v = row.get(p);
                return (
                  <td key={p.id} className={`p-4 text-ink ${highlight === p.id ? "bg-sand/50" : ""}`}>
                    {v === true ? (
                      <Check className="h-4 w-4 text-brass-deep" aria-label="Termasuk" />
                    ) : v === false ? (
                      <Minus className="h-4 w-4 text-line" aria-label="Tidak termasuk" />
                    ) : (
                      v
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
