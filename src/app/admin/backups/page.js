"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, DatabaseBackup, Download, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/admin/AuthContext";
import { toast } from "@/components/ui/feedback";

const size = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const label = (name) => {
  const m = /jd-backup-(\d{4})-(\d{2})-(\d{2})-(\d{2})(\d{2})(-manual)?/.exec(name);
  if (!m) return name;
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T00:00:00`).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
  return `${d}, ${m[4]}.${m[5]} WIB`;
};

export default function BackupsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    if (user && user.role !== "superadmin") {
      router.push("/admin");
      return;
    }
    api.admin.getBackups().then(setData, (e) => toast.error(e.message));
  }, [user, router]);

  const create = async () => {
    setBusy(true);
    try {
      const r = await api.admin.createBackup();
      toast.success(`Backup dibuat (${size(r.size)}).`);
      setData(await api.admin.getBackups());
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const download = async (name) => {
    setDownloading(name);
    try {
      const { url } = await api.admin.backupLink(name);
      window.location.assign(url);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setTimeout(() => setDownloading(null), 800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-ink">Backup</h1>
          <p className="mt-1 max-w-2xl text-sm text-stone">
            Salinan seluruh data (klien, tamu, booking, pembayaran, admin, pengaturan) dalam satu file terkompresi di penyimpanan privat.
            Foto dan lagu tidak ikut disalin.
          </p>
        </div>
        <button
          type="button"
          onClick={create}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <DatabaseBackup className="h-4 w-4" aria-hidden="true" />}
          Buat backup sekarang
        </button>
      </div>

      {data && (
        <div className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${data.scheduled ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
          <CalendarClock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            {data.scheduled
              ? "Backup otomatis aktif: dijalankan setiap hari pukul 02.17 WIB dan menyimpan 30 file terakhir."
              : "Backup otomatis belum aktif. Isi CRON_SECRET di hosting, lalu SITE_URL dan CRON_SECRET di GitHub Secrets (lihat README)."}
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
        {!data ? (
          <p className="p-8 text-center text-sm text-stone">Memuat…</p>
        ) : data.backups.length === 0 ? (
          <p className="p-8 text-center text-sm text-stone">Belum ada backup.</p>
        ) : (
          <table className="w-full text-sm">
            <caption className="sr-only">Daftar backup</caption>
            <thead className="border-b border-line text-left text-xs uppercase tracking-wider text-stone">
              <tr>
                <th scope="col" className="px-6 py-3 font-semibold">Waktu</th>
                <th scope="col" className="px-6 py-3 font-semibold">Jenis</th>
                <th scope="col" className="px-6 py-3 font-semibold">Ukuran</th>
                <th scope="col" className="px-6 py-3"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.backups.map((b) => (
                <tr key={b.name}>
                  <td className="px-6 py-3 text-ink">{label(b.name)}</td>
                  <td className="px-6 py-3 text-stone">{b.name.includes("-manual") ? "Manual" : "Otomatis"}</td>
                  <td className="px-6 py-3 tabular-nums text-stone">{size(b.size)}</td>
                  <td className="px-6 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => download(b.name)}
                      disabled={downloading === b.name}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] font-medium text-ink hover:border-brass disabled:opacity-60"
                      aria-label={`Unduh backup ${label(b.name)}`}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" /> Unduh
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="text-[12.5px] leading-relaxed text-stone">
        Untuk memulihkan: unduh file, lalu jalankan <code className="rounded bg-ivory px-1">node scripts/restore-backup.mjs nama-file.json.gz</code> untuk
        pratinjau, dan tambahkan <code className="rounded bg-ivory px-1">--apply</code> untuk menulis ke Supabase.
      </p>
    </div>
  );
}
