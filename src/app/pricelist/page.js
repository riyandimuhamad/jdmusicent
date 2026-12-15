"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import PackageCard from "@/components/live-music/PackageCard";
import DetailsModal from "@/components/live-music/DetailsModal";
import Link from "next/link";
import { applyPackagePrices, usePublicSettings } from "@/lib/pricing/live-music";
import { INVITATION_PACKAGES } from "@/data/invitation-packages";
import { normalizeSiteContent } from "@/data/site-content";
import { addonPrice, listPrice, normalizeBundling, standalonePrice } from "@/lib/pricing/invitation";
import { formatIDR } from "@/lib/utils";
import { titleCase } from "@/components/landing/PackagesSection";
import { Container, Eyebrow, PageHeader } from "@/components/site/ui";

const WA = process.env.NEXT_PUBLIC_ADMIN_WA || "6285147746761";

export default function PricelistPage() {
  const router = useRouter();
  const settings = usePublicSettings();
  const packages = applyPackagePrices(settings);
  const dpPercent = settings?.payment?.dpPercent ?? 30;
  const bundling = normalizeBundling(settings);
  const { contact } = normalizeSiteContent(settings?.content);
  const wa = contact.whatsapp || WA;
  const notes = [
    ["Pemesanan minimal H-14", "Memberi waktu bagi musisi untuk menyiapkan dan berlatih lagu pilihan Anda."],
    [`Uang muka ${dpPercent}%`, `Tanggal dikunci setelah DP minimal ${dpPercent}% dari total paket kami terima.`],
    ["Sound system termasuk", "Sound system panggung dan operator suara datang bersama band."],
    ["Transportasi", "Harga berlaku untuk Bandung dan sekitarnya. Di luar itu dikenakan biaya akomodasi yang wajar."],
  ];
  const [selected, setSelected] = useState(null);

  const book = (pkg) => router.push(`/booking?package=${pkg.id}`);
  const close = useCallback(() => setSelected(null), []);

  const roles = [...new Set(packages.flatMap((p) => p.specifications?.personnel || []))];

  return (
    <div className="bg-ivory text-ink">
      <PageHeader decor="stave" eyebrow="Paket live music" title="Pilih formasi yang sesuai dengan acara Anda.">
        Semua paket sudah termasuk sound system, operator, dan konsultasi setlist. Harga per acara untuk wilayah
        Bandung dan sekitarnya.
      </PageHeader>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} onShowDetails={setSelected} onBook={book} />
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-white py-16 sm:py-20">
        <Container>
          <Eyebrow>Perbandingan</Eyebrow>
          <h2 className="mt-3 font-serif text-[28px] font-medium sm:text-[34px]">Siapa saja yang tampil di tiap paket</h2>
          <div className="mt-8 overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[640px] text-left text-[14px]">
              <thead className="bg-ivory">
                <tr>
                  <th scope="col" className="px-5 py-4 font-medium text-stone">Personel</th>
                  {packages.map((p) => (
                    <th key={p.id} scope="col" className="px-5 py-4 font-serif text-[16px] font-medium">
                      {titleCase(p.name)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {roles.map((r) => (
                  <tr key={r}>
                    <th scope="row" className="px-5 py-3.5 font-normal">{r}</th>
                    {packages.map((p) => {
                      const has = p.specifications?.personnel?.includes(r);
                      return (
                        <td key={p.id} className="px-5 py-3.5">
                          {has ? (
                            <span className="text-ink">Ya</span>
                          ) : (
                            <span className="text-stone/60" aria-label="Tidak">–</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="bg-ivory/60">
                  <th scope="row" className="px-5 py-3.5 font-normal">Sound system</th>
                  {packages.map((p) => (
                    <td key={p.id} className="px-5 py-3.5">{p.soundSystem?.replace("Sound System ", "")}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-sand/40 py-16 sm:py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <Eyebrow>Paket undangan digital</Eyebrow>
              <h2 className="mt-3 font-serif text-[28px] font-medium sm:text-[34px]">Undangan website, tiga pilihan paket.</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-stone">
                Semua paket bisa memakai tema mana pun. Bila digabung dengan paket live music, harga undangan lebih hemat.
              </p>
            </div>
            <Link href="/undangan#paket" className="rounded-full border border-ink/20 px-6 py-3 text-[14px] font-medium hover:border-ink/40">
              Bandingkan isi paket
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {INVITATION_PACKAGES.map((p, i) => {
              const price = standalonePrice(p.id, settings);
              const was = listPrice(p.id, settings);
              return (
                <Link
                  key={p.id}
                  href={`/undangan/booking?paket=${p.id}`}
                  data-reveal
                  style={{ "--reveal-i": i }}
                  className="group flex flex-col rounded-2xl border border-line bg-white p-6 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-ink/30"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-[22px]">{p.name}</h3>
                    {p.popular && <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brass-deep">Paling dipilih</span>}
                  </div>
                  <p className="mt-2 text-[14px] leading-relaxed text-stone">{p.tagline}</p>
                  <p className="mt-auto pt-5 text-[22px] font-semibold">
                    {formatIDR(price)}
                    {was > price && <span className="ml-2 text-[14px] font-normal text-stone line-through">{formatIDR(was)}</span>}
                  </p>
                  <p className="mt-1 text-[13px] text-stone">
                    {p.limits.photos} foto · aktif {p.activeMonths} bulan
                    {bundling.enabled ? ` · ${formatIDR(addonPrice(p.id, settings))} bila dengan live music` : ""}
                  </p>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="border-t border-line py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Sebelum memesan</Eyebrow>
            <h2 className="mt-3 font-serif text-[28px] font-medium sm:text-[34px]">Catatan pemesanan</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-stone">
              Butuh instrumen tambahan seperti string, trumpet, atau harpa? Kami bisa menyusun formasi khusus.
            </p>
            <a
              href={`https://wa.me/${wa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex rounded-full border border-ink/20 px-6 py-3 text-[14px] font-medium hover:border-ink/40"
            >
              Hubungi admin
            </a>
          </div>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {notes.map(([t, d]) => (
              <div key={t} className="border-t border-ink/15 pt-5">
                <dt className="font-serif text-[19px]">{t}</dt>
                <dd className="mt-2 text-[14.5px] leading-relaxed text-stone">{d}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <DetailsModal isOpen={Boolean(selected)} pkg={selected} onClose={close} onBook={book} />
    </div>
  );
}
