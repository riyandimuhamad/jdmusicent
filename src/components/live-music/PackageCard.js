"use client";

import { formatIDR } from "@/lib/utils";
import { titleCase } from "@/components/landing/PackagesSection";

export default function PackageCard({ pkg, onShowDetails, onBook }) {
  const count = pkg.specifications?.personnel?.length || 0;
  const discount = pkg.originalPrice > pkg.price;

  return (
    <article
      className={`relative flex h-full flex-col rounded-2xl border bg-white p-7 text-ink shadow-[0_1px_2px_rgba(14,23,38,0.04),0_12px_32px_-18px_rgba(14,23,38,0.18)] ${
        pkg.isPopular ? "border-brass/60" : "border-line"
      }`}
    >
      {pkg.isPopular && (
        <span className="absolute -top-3 left-7 rounded-full bg-navy px-3 py-1 text-[11px] font-medium text-white">
          Paling sering dipilih
        </span>
      )}
      <p className="text-[12.5px] text-stone">{count} musisi · {pkg.soundSystem}</p>
      <h3 className="mt-3 font-serif text-[26px] font-medium leading-tight">{titleCase(pkg.name)}</h3>
      <p className="mt-2 text-[14.5px] leading-relaxed text-stone">{pkg.tagline}</p>

      <div className="mt-6 border-t border-line pt-6">
        {discount && (
          <p className="text-[13px] text-stone">
            <span className="line-through">{formatIDR(pkg.originalPrice)}</span>
            <span className="ml-2 font-medium text-brass-deep">
              hemat {Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100)}%
            </span>
          </p>
        )}
        <p className="font-serif text-[30px] leading-tight">{formatIDR(pkg.price)}</p>
        <p className="text-[13px] text-stone">per acara</p>
      </div>

      <dl className="mt-6 space-y-4 text-[14px]">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">Personel</dt>
          <dd className="mt-1 leading-relaxed">{pkg.specifications?.personnel?.join(", ") || pkg.members}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">Termasuk</dt>
          <dd className="mt-1 leading-relaxed">{pkg.features.join(", ")}</dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-col gap-2 pt-8">
        <button
          type="button"
          onClick={() => onBook(pkg)}
          className={`flex-1 rounded-full px-5 py-3 text-[14px] font-medium transition-colors ${
            pkg.isPopular ? "bg-brass text-navy hover:bg-[#c9a35b]" : "bg-navy text-white hover:bg-navy-soft"
          }`}
        >
          Pilih paket
        </button>
        <button
          type="button"
          onClick={() => onShowDetails(pkg)}
          className="flex-1 rounded-full border border-ink/15 px-5 py-3 text-[14px] font-medium text-ink transition-colors hover:border-ink/35"
        >
          Spesifikasi
        </button>
      </div>
    </article>
  );
}
