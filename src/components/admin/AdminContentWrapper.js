"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Bell, Menu } from "lucide-react";
import { useAuth } from "@/components/admin/AuthContext";
import { useSidebar } from "@/components/admin/SidebarContext";
import { api } from "@/lib/api";
import { toast, confirmDialog } from "@/components/ui/feedback";

export default function AdminContentWrapper({ children }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { isOpen, setIsOpen } = useSidebar();
  const isAuthPage = pathname.startsWith("/admin/login") || pathname.startsWith("/admin/forgot-password");

  const [notifications, setNotifications] = useState([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  useEffect(() => {
    const fetchNotifs = async () => {
      let activities, clients;
      try {
        [{ activities }, clients] = await Promise.all([api.admin.dashboard(), api.admin.getClients()]);
      } catch {
        return;
      }

      const now = new Date();
      now.setHours(0, 0, 0, 0);

      const expiredClients = clients.filter((c) => {
        if (!c.eventDateISO || c.status === "Diarsipkan") return false;
        const eventDate = new Date(c.eventDateISO);
        return now > eventDate;
      });

      const expiryNotifs = expiredClients.map((c) => ({
        id: `exp_${c.id}`,
        type: "expiry",
        title: `Acara Telah Usai: ${c.short}`,
        description: `Acara pernikahan klien ini telah lewat. Segera arsipkan undangan.`,
        created_at: new Date().toISOString(),
        clientId: c.id,
      }));

      setNotifications([...expiryNotifs, ...activities].slice(0, 5));
    };

    if (user && !isAuthPage) {
      fetchNotifs();
      const interval = setInterval(fetchNotifs, 60000);
      return () => clearInterval(interval);
    }
  }, [user, isAuthPage]);

  return (
    <main className={cn("flex min-h-screen min-w-0 flex-1 flex-col bg-ivory text-ink", !isAuthPage ? "p-4 sm:p-8 md:ml-64" : "")}>
      <div className={cn("relative mx-auto flex w-full min-w-0 flex-1 flex-col", !isAuthPage ? "max-w-7xl" : "")}>
        {!isAuthPage && (
          <div className="relative z-40 mb-5 flex items-center justify-between gap-3">
            <button
              onClick={() => setIsOpen(true)}
              aria-label="Buka menu"
              className="rounded-lg border border-line bg-white p-2.5 text-ink shadow-sm transition-colors hover:bg-sand/40 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="hidden text-[13px] text-stone md:block">
              {new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </p>
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                aria-label="Notifikasi"
                className="relative rounded-lg border border-line bg-white p-2.5 text-stone shadow-sm transition-colors hover:text-ink"
              >
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-80 overflow-hidden rounded-xl border border-line bg-white shadow-[0_20px_50px_-20px_rgba(14,23,38,0.35)]">
                  <div className="flex items-center justify-between border-b border-line bg-ivory/70 px-4 py-3">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">Notifikasi terbaru</h3>
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                      {notifications.length}
                    </span>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((notif) => (
                        <div key={notif.id} className="border-b border-line/70 p-4 transition-colors hover:bg-ivory/60">
                          <p className={`mb-1 text-[14px] font-medium ${notif.type === "expiry" ? "text-red-700" : "text-ink"}`}>
                            {notif.title}
                          </p>
                          <p className="text-[12.5px] leading-relaxed text-stone">{notif.description}</p>
                          <div className="mt-3 flex items-center justify-between">
                            <p className="font-mono text-[10px] text-stone/80">{new Date(notif.created_at).toLocaleString("id-ID")}</p>
                            {notif.type === "expiry" && (
                              <button
                                onClick={async () => {
                                  if (!(await confirmDialog({ title: "Arsipkan klien ini?", message: "Undangan dan portalnya tidak bisa dibuka lagi sampai statusnya diubah.", confirmLabel: "Arsipkan", tone: "danger" }))) return;
                                  try {
                                    await api.admin.updateClient(notif.clientId, { status: "Diarsipkan" });
                                  } catch (e) {
                                    toast.error(e.message);
                                    return;
                                  }
                                  toast.success("Klien berhasil diarsipkan.");
                                  setNotifications((prev) => prev.filter((n) => n.id !== notif.id));
                                }}
                                className="rounded-md bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700 transition-colors hover:bg-red-600 hover:text-white"
                              >
                                Arsipkan
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-[13px] text-stone">Tidak ada notifikasi baru</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {children}
      </div>
    </main>
  );
}
