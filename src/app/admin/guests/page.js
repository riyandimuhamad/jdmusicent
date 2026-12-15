"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { toast, confirmDialog } from "@/components/ui/feedback";
import { CheckCircle, XCircle, Download, Trash2 } from "lucide-react";

export default function AdminGuestsPage() {
  const [guests, setGuests] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [guestsData, clientsData] = await Promise.all([
          api.admin.getGuests(selectedClient === "all" ? null : selectedClient),
          api.admin.getClients()
        ]);
        setGuests(guestsData);
        setClients(clientsData);
        setError("");
      } catch (e) {
        setError(e.message);
      }
      setLoading(false);
    };
    
    fetchData();
  }, [selectedClient]);

  const handleDelete = async (guest) => {
    if (!(await confirmDialog({ title: `Hapus ucapan dari "${guest.name}"?`, message: "Ucapan ini tidak akan tampil lagi di undangan.", confirmLabel: "Hapus", tone: "danger" }))) return;
    try {
      await api.admin.deleteGuest(guest.id);
      setGuests((list) => list.filter((g) => g.id !== guest.id));
      toast.success("Ucapan dihapus.");
    } catch (e) {
      toast.error(e.message);
    }
  };

  // Guests type these values themselves: a leading = + - @ would run as a formula in Excel.
  const csvCell = (value) => {
    let s = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };

  const handleExportCSV = () => {
    if (guests.length === 0) {
      toast.info("Belum ada data tamu untuk diekspor.");
      return;
    }

    // Buat Header CSV
    const headers = ["Nama Tamu", "Klien / Acara", "Status Kehadiran", "Pesan / Ucapan", "Waktu Konfirmasi"];
    
    // Konversi baris data
    const rows = guests.map(g => [
      csvCell(g.name),
      csvCell(g.client_id),
      csvCell(g.status === 'hadir' ? 'Hadir' : 'Tidak Hadir'),
      csvCell(g.message || '-'),
      csvCell(new Date(g.created_at).toLocaleString("id-ID"))
    ]);

    // Gabungkan dengan newline
    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    
    // Buat dan trigger download blob
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    link.setAttribute("href", url);
    link.setAttribute("download", `Data_RSVP_${selectedClient === "all" ? "Semua_Klien" : selectedClient}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <div className="text-center py-20 font-bold text-stone">Memuat data tamu...</div>;
  if (error) return <div className="text-center py-20 font-bold text-red-700">{error}</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-0 sm:pr-16">
        <div>
          <h1 className="font-serif font-medium text-3xl text-ink">Daftar Tamu (RSVP)</h1>
          <p className="text-stone mt-1">Kelola dan lihat konfirmasi kehadiran tamu Anda.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="flex items-center gap-2">
            <label htmlFor="guest-client-filter" className="whitespace-nowrap text-sm font-medium text-ink/80">Klien</label>
            <select id="guest-client-filter"
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="px-3 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink"
            >
              <option value="all">Semua Klien</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.short || [c.groomNick || c.groom, c.brideNick || c.bride].filter(Boolean).join(" & ") || c.id}</option>
              ))}
            </select>
          </div>
          
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-brass hover:text-brass-deep"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-line shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-white text-ink/80 font-semibold border-b border-line">
              <tr>
                <th className="px-6 py-4">Nama Tamu</th>
                <th className="px-6 py-4">Klien / Acara</th>
                <th className="px-6 py-4">Status Kehadiran</th>
                <th className="px-6 py-4">Pesan / Ucapan</th>
                <th className="px-6 py-4">Waktu Konfirmasi</th>
                <th className="px-6 py-4"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {guests.map((guest) => (
                <tr key={guest.id} className="hover:bg-ivory transition-colors">
                  <td className="px-6 py-4 font-medium text-ink">{guest.name}</td>
                  <td className="px-6 py-4 text-xs font-mono text-stone bg-ivory/70 rounded px-2">{guest.client_id}</td>
                  <td className="px-6 py-4">
                    {guest.status === "hadir" ? (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Hadir</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Tidak Hadir</span>
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-ink/80 max-w-xs truncate" title={guest.message}>
                    {guest.message || "-"}
                  </td>
                  <td className="px-6 py-4 text-stone text-xs">
                    {new Date(guest.created_at).toLocaleString("id-ID")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(guest)}
                      className="p-2 rounded-lg text-stone hover:text-red-700 hover:bg-red-500/10 transition-colors"
                      aria-label={`Hapus ucapan dari ${guest.name}`}
                      title="Hapus ucapan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              
              {guests.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-stone">Belum ada tamu yang mengisi RSVP.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
