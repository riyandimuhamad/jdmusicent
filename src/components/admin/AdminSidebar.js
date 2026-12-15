"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Send, Globe, LogOut, CalendarDays, X, Settings, UserCog, BarChart3, Bug, DatabaseBackup, FileEdit } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/admin/AuthContext";
import { useSidebar } from "@/components/admin/SidebarContext";

export default function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { isOpen, setIsOpen } = useSidebar();

  if (pathname.startsWith("/admin/login") || pathname.startsWith("/admin/forgot-password")) {
    return null;
  }

  const navLinks = [
    { href: "/admin", icon: LayoutDashboard, label: "Ringkasan", exact: true },
    { href: "/admin/bookings", icon: CalendarDays, label: "Pesanan Masuk" },
    { href: "/admin/clients", icon: Globe, label: "Manajemen Klien" },
    { href: "/admin/guests", icon: Users, label: "Daftar Tamu (RSVP)" },
    { href: "/admin/broadcast", icon: Send, label: "WA Broadcast" },
    { href: "/admin/analytics", icon: BarChart3, label: "Analitik" },
  ];

  // Shown to superadmins only; the server enforces the same rule on every call.
  if (user?.role === "superadmin") {
    navLinks.push(
      { href: "/admin/content", icon: FileEdit, label: "Konten Situs" },
      { href: "/admin/settings", icon: Settings, label: "Pengaturan" },
      { href: "/admin/errors", icon: Bug, label: "Log Error" },
      { href: "/admin/backups", icon: DatabaseBackup, label: "Backup" },
      { href: "/admin/users", icon: UserCog, label: "Manajemen Admin" }
    );
  }

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-30 bg-navy/50 backdrop-blur-sm md:hidden" onClick={() => setIsOpen(false)} />
      )}

      <aside
        className={cn(
          "fixed z-40 flex h-full w-64 flex-col bg-navy text-white transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="relative h-9 w-9 overflow-hidden rounded-lg">
              <Image src="/logo-3d.png" alt="" fill sizes="36px" className="object-cover" />
            </span>
            <span className="leading-tight">
              <span className="block font-serif text-[17px]">JD Music</span>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-brass">Panel admin</span>
            </span>
          </Link>
          <button className="p-1 text-slate-400 hover:text-white md:hidden" onClick={() => setIsOpen(false)} aria-label="Tutup menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {navLinks.map((link) => {
            const isActive = link.exact ? pathname === link.href : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "relative flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[14px] transition-colors",
                  isActive ? "bg-white/[0.08] text-white" : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
                )}
              >
                {isActive && <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-brass" />}
                <link.icon className={cn("h-[18px] w-[18px]", isActive ? "text-brass" : "text-slate-400")} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-0.5 border-t border-white/10 px-3 py-4">
          {user && (
            <div className="mb-2 px-3.5">
              <p className="truncate text-[13px] text-white">{user.name || user.username}</p>
              <p className="text-[11px] text-slate-400">{user.role === "superadmin" ? "Super Admin" : "Admin"}</p>
            </div>
          )}
          <Link
            href="/undangan"
            className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[14px] text-slate-300 transition-colors hover:bg-white/[0.04] hover:text-white"
          >
            <Globe className="h-[18px] w-[18px] text-slate-400" />
            <span>Lihat situs</span>
          </Link>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-[14px] text-slate-300 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-[18px] w-[18px] text-slate-400" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
