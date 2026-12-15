"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronDown, Monitor, RefreshCw, RotateCcw, Server, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/admin/AuthContext";
import { confirmDialog, toast } from "@/components/ui/feedback";

const when = (iso) => new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function ErrorsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [rows, setRows] = useState(null);
  const [show, setShow] = useState("open");
  const [open, setOpen] = useState(null);

  const load = useCallback(() => api.admin.getErrors().then(setRows, (e) => toast.error(e.message)), []);

  useEffect(() => {
    if (user && user.role !== "superadmin") {
      router.push("/admin");
      return;
    }
    api.admin.getErrors().then(setRows, (e) => toast.error(e.message));
  }, [user, router]);

  const toggle = async (row) => {
    try {
      await api.admin.updateError(row.id, { resolved: !row.resolved });
      setRows((list) => list.map((r) => (r.id === row.id ? { ...r, resolved: !r.resolved } : r)));
      toast.success(row.resolved ? "Dibuka lagi." : "Ditandai selesai.");
    } catch (e) {
      toast.error(e.message);
    }
  };

  const clear = async () => {
    if (!(await confirmDialog({ title: "Hapus error yang sudah selesai?", message: "Riwayatnya dihapus permanen.", confirmLabel: "Hapus", tone: "danger" }))) return;
    try {
      await api.admin.clearResolvedErrors();
      await load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const list = (rows || []).filter((r) => (show === "open" ? !r.resolved : r.resolved));
  const openCount = (rows || []).filter((r) => !r.resolved).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-ink">Log Error</h1>
          <p className="mt-1 text-sm text-stone">Error dari server dan browser pengunjung, dikelompokkan per jenis. Error baru dikirim ke WhatsApp admin.</p>
        </div>
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Tampilkan" className="inline-flex rounded-full border border-line bg-white p-1">
            {[
              ["open", `Belum selesai (${openCount})`],
              ["resolved", "Selesai"],
            ].map(([k, l]) => (
              <button
                key={k}
                type="button"
                aria-pressed={show === k}
                onClick={() => setShow(k)}
                className={cn("rounded-full px-3.5 py-1.5 text-[13px] font-medium", show === k ? "bg-navy text-white" : "text-ink hover:bg-ivory")}
              >
                {l}
              </button>
            ))}
          </div>
          <button type="button" onClick={load} className="rounded-full border border-line bg-white p-2 text-stone hover:text-ink" aria-label="Muat ulang" title="Muat ulang">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
        {!rows ? (
          <p className="p-8 text-center text-sm text-stone">Memuat…</p>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-12 text-center">
            <CheckCircle2 className="h-8 w-8 text-emerald-700" aria-hidden="true" />
            <p className="text-sm text-stone">{show === "open" ? "Tidak ada error yang perlu ditangani." : "Belum ada error yang ditandai selesai."}</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {list.map((r) => {
              const expanded = open === r.id;
              return (
                <li key={r.id} className="p-5">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ivory text-ink" title={r.source === "client" ? "Browser" : "Server"}>
                      {r.source === "client" ? <Monitor className="h-4 w-4" aria-hidden="true" /> : <Server className="h-4 w-4" aria-hidden="true" />}
                      <span className="sr-only">{r.source === "client" ? "Browser" : "Server"}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-mono text-[13px] text-ink">{r.message}</p>
                      <p className="mt-1 text-[12.5px] text-stone">
                        {r.path || "-"} · {r.count.toLocaleString("id-ID")}× · terakhir {when(r.last_seen)} · pertama {when(r.created_at)}
                      </p>
                      {expanded && r.stack && (
                        <pre className="mt-3 max-h-64 overflow-auto rounded-xl bg-ivory p-3 text-[11.5px] leading-relaxed text-ink">{r.stack}</pre>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      {r.stack && (
                        <button
                          type="button"
                          onClick={() => setOpen(expanded ? null : r.id)}
                          aria-expanded={expanded}
                          className="rounded-lg p-2 text-stone hover:bg-ivory hover:text-ink"
                          aria-label={expanded ? "Sembunyikan detail" : "Lihat detail"}
                          title="Detail"
                        >
                          <ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggle(r)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] font-medium text-ink hover:border-brass"
                      >
                        {r.resolved ? <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                        {r.resolved ? "Buka lagi" : "Selesai"}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {show === "resolved" && list.length > 0 && (
        <div className="flex justify-end">
          <button type="button" onClick={clear} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm text-red-800 hover:border-red-300">
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus yang sudah selesai
          </button>
        </div>
      )}
    </div>
  );
}
