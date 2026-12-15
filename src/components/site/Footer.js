"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { normalizeSiteContent } from "@/data/site-content";
import { usePublicSettings } from "@/lib/pricing/live-music";
import { isPublicChromeHidden } from "./Navbar";

export default function Footer() {
  const pathname = usePathname() || "/";
  const settings = usePublicSettings();
  if (isPublicChromeHidden(pathname)) return null;

  const content = normalizeSiteContent(settings?.content);
  const { contact, team, portfolio } = content;
  const year = new Date().getFullYear();

  const companyLinks = [
    { href: "/#tentang", label: "Tentang kami" },
    team.visible !== false && { href: "/#tim", label: "Tim musisi" },
    portfolio.visible !== false && { href: "/#portofolio", label: "Portofolio" },
    { href: "/booking", label: "Booking acara" },
    { href: "/privasi", label: "Kebijakan privasi" },
  ].filter(Boolean);

  const columns = [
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
      links: companyLinks,
    },
  ];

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
            <p className="mt-5 max-w-sm text-[14px] leading-relaxed">{contact.footerTagline}</p>
          </div>

          {columns.map((col) => (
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
              <li>{contact.cityRegion}</li>
              <li>
                <a
                  href={`https://wa.me/${contact.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp {contact.whatsappLabel}
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`} className="hover:text-white">
                  {contact.email}
                </a>
              </li>
              <li>{contact.hours}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12.5px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} JD Music Entertainment</p>
          <div className="flex gap-6">
            <Link href="/privasi" className="hover:text-white">
              Kebijakan Privasi
            </Link>
            {contact.instagramUrl && (
              <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Instagram
              </a>
            )}
            {contact.youtubeUrl && (
              <a href={contact.youtubeUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                YouTube
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
