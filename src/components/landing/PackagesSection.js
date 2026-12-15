"use client";

import Link from "next/link";
import { usePackages } from "@/lib/pricing/live-music";
import { formatIDR } from "@/lib/utils";
import { Container, Eyebrow } from "@/components/site/ui";

export function titleCase(s) {
  return s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
}

export default function PackagesSection() {
  const packages = usePackages();

  return (
    <section id="paket" className="scroll-mt-16 bg-white py-20 text-ink sm:py-28">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end" data-reveal>
          <div className="max-w-2xl">
            <Eyebrow>Paket live music</Eyebrow>
            <h2 className="mt-4 font-serif text-[32px] font-medium leading-[1.15] sm:text-[42px]">
              Empat formasi, harga jelas sejak awal.
            </h2>
          </div>
          <Link href="/pricelist" className="group text-[14.5px] font-medium text-ink underline-offset-4 hover:underline">
            Bandingkan semua paket <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {packages.map((pkg, i) => {
            const count = pkg.specifications?.personnel?.length || 0;
            return (
              <Link
                key={pkg.id}
                href={`/booking?package=${pkg.id}`}
                data-reveal
                style={{ "--reveal-i": i }}
                className="group relative flex flex-col bg-white p-7 transition-colors hover:bg-ivory"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-brass transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
                <div className="flex min-h-[20px] items-center justify-between">
                  <span className="text-[12px] text-stone">{count} musisi</span>
                  {pkg.isPopular && (
                    <span className="rounded-full bg-ivory px-2.5 py-1 text-[11px] font-medium text-brass-deep ring-1 ring-line group-hover:bg-white">
                      Paling sering dipilih
                    </span>
                  )}
                </div>
                <h3 className="mt-5 font-serif text-[23px] font-medium leading-tight">{titleCase(pkg.name)}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-stone">{pkg.tagline}</p>
                <p className="mt-5 text-[13px] leading-relaxed text-ink/80">{pkg.members}</p>
                <div className="mt-auto pt-8">
                  {pkg.originalPrice > pkg.price && (
                    <p className="text-[13px] text-stone line-through">{formatIDR(pkg.originalPrice)}</p>
                  )}
                  <p className="font-serif text-[24px]">{formatIDR(pkg.price)}</p>
                  <p className="text-[12.5px] text-stone">per acara, termasuk sound system</p>
                  <span className="mt-5 inline-block text-[14px] font-medium text-brass-deep">
                    Pilih paket <span aria-hidden className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
