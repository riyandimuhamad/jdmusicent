"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/pricelist", label: "Paket Live Music" },
  { href: "/undangan", label: "Undangan Digital" },
  { href: "/booking", label: "Booking" },
];

const HIDDEN_ON = ["/demo", "/admin", "/invite-wedding", "/client-portal", "/invoice"];

export function isPublicChromeHidden(pathname) {
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return true;
  // Rute lama /undangan/[slug] (selain /undangan/booking) dialihkan ke /invite-wedding/[slug]
  const m = pathname.match(/^\/undangan\/([^/]+)/);
  return Boolean(m && m[1] !== "booking");
}

function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Tutup menu mobile saat pindah halaman (tanpa effect)
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (isPublicChromeHidden(pathname)) return null;

  const transparent = pathname === "/" && !scrolled && !open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        transparent ? "bg-transparent" : "border-b border-white/10 bg-navy/95 backdrop-blur"
      }`}
    >
      <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="relative h-8 w-8 overflow-hidden rounded-md">
            <Image src="/logo-3d.png" alt="" fill sizes="32px" className="object-cover" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[16px] font-semibold tracking-wide text-white">JD Music</span>{" "}
            <span className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.22em] text-slate-400">
              Entertainment
            </span>
            <span className="sr-only"> – beranda</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigasi utama">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-2 text-[13.5px] transition-colors ${
                  active ? "text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-brass transition-opacity ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/booking"
            className="hidden rounded-full bg-brass px-5 py-2 text-[13px] font-medium text-navy transition-colors hover:bg-[#c9a35b] sm:inline-flex"
          >
            Cek ketersediaan
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-white md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Tutup menu" : "Buka menu"}
          >
            <span className="relative block h-3 w-5">
              <span
                className={`absolute left-0 h-px w-5 bg-current transition-transform ${
                  open ? "top-1.5 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-1.5 h-px w-5 bg-current transition-opacity ${open ? "opacity-0" : ""}`}
              />
              <span
                className={`absolute left-0 h-px w-5 bg-current transition-transform ${
                  open ? "top-1.5 -rotate-45" : "top-3"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-white/10 bg-navy md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-5 py-3" aria-label="Navigasi mobile">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between border-b border-white/5 py-3.5 text-[15px] ${
                    active ? "text-white" : "text-slate-300"
                  }`}
                >
                  {item.label}
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-brass" />}
                </Link>
              );
            })}
            <Link
              href="/booking"
              onClick={() => setOpen(false)}
              className="mb-2 mt-4 rounded-full bg-brass py-3 text-center text-[14px] font-medium text-navy"
            >
              Cek ketersediaan
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
