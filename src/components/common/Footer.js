"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { isPublicChromeHidden } from "./Navbar";

const WA = process.env.NEXT_PUBLIC_ADMIN_WA || "6285147746761";

const COLUMNS = [
  {
    title: "Layanan",
    links: [
      { href: "/pricelist", label: "Acoustic" },
      { href: "/pricelist", label: "Full Band" },
      { href: "/pricelist", label: "Concert Band" },
      { href: "/undangan", label: "Undangan digital" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { href: "/#tentang", label: "Tentang kami" },
      { href: "/#tim", label: "Tim musisi" },
      { href: "/#portofolio", label: "Portofolio" },
      { href: "/booking", label: "Booking acara" },
      { href: "/privasi", label: "Kebijakan privasi" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname() || "/";
  if (isPublicChromeHidden(pathname)) return null;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-navy text-slate-400">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-12">
          <div className="col-span-2 md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="relative h-8 w-8 overflow-hidden rounded-md">
                <Image src="/logo-3d.png" alt="" fill sizes="32px" className="object-cover" />
              </span>
              <span className="font-serif text-[17px] font-semibold text-white">JD Music Entertainment</span>
            </Link>
            <p className="mt-5 max-w-sm text-[14px] leading-relaxed">
              Live music untuk pernikahan, gala, dan acara korporat. Berbasis di Bandung, tampil di seluruh
              Jawa Barat dan Jabodetabek.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title} className="md:col-span-2">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                {col.title}
              </p>
              <ul className="mt-4 space-y-2.5 text-[14px]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-2 md:col-span-3">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
              Kontak
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              <li>Bandung, Jawa Barat</li>
              <li>
                <a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  WhatsApp +62 851-4774-6761
                </a>
              </li>
              <li>
                <a href="mailto:info@jdmusic.ent" className="hover:text-white">
                  info@jdmusic.ent
                </a>
              </li>
              <li>Setiap hari, 09.00–21.00 WIB</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12.5px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} JD Music Entertainment</p>
          <div className="flex gap-6">
            <Link href="/privasi" className="hover:text-white">
              Kebijakan Privasi
            </Link>
            <a href="https://instagram.com/jdmusic_ent" target="_blank" rel="noopener noreferrer" className="hover:text-white">
              Instagram
            </a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="hover:text-white">
              YouTube
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
