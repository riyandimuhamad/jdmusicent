"use client";

import React, { useState, useEffect } from "react";
import { formatIDR, cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { CalendarDays, Search, CheckCircle, XCircle, Clock, Eye, X, MapPin, Music, Phone, RefreshCw, Trash2 } from "lucide-react";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [statusFilter, setStatusFilter] = useState('Semua');

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    setLoading(true);
    let data = [];
    try {
      data = await api.admin.getBookings();
    } catch (e) {
      alert(e.message);
    }
    // Sort by created_at descending
    const sorted = data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    setBookings(sorted);
    setLoading(false);
  }

  const handleStatusChange = async (id, newStatus) => {
    const isConfirmed = window.confirm(`Apakah Anda yakin ingin mengubah status pesanan menjadi "${newStatus}"?`);
    if (!isConfirmed) {
      // Re-load to reset the select dropdown to its original value if canceled
      await loadBookings();
      return;
    }
    try {
      await api.admin.updateBookingStatus(id, newStatus);
    } catch (e) {
      alert(e.message);
    }
    await loadBookings();
  };

  const handleDeleteBooking = async (id) => {
    const isConfirmed = window.confirm(`PERINGATAN: Apakah Anda yakin ingin menghapus data pesanan ini secara permanen?`);
    if (isConfirmed) {
      try {
        await api.admin.deleteBooking(id);
      } catch (e) {
        alert(e.message);
      }
      await loadBookings();
    }
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case "Dikonfirmasi":
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Dikonfirmasi</span>
          </span>
        );
      case "Ditolak":
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase">
            <XCircle className="w-3.5 h-3.5" />
            <span>Ditolak</span>
          </span>
        );
      case "Menunggu Konfirmasi":
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold uppercase">
            <Clock className="w-3.5 h-3.5" />
            <span>Menunggu</span>
          </span>
        );
    }
  };

  const filteredBookings = bookings.filter(b => {
    if (statusFilter === 'Semua') return true;
    return b.status === statusFilter;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-medium text-ink tracking-tight">Manajemen Booking Live Music</h1>
          <p className="text-stone mt-1 text-sm">Pantau dan kelola pesanan masuk paket Live Band & Acoustic dari klien.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-line shadow-sm overflow-hidden">
        <div className="p-6 border-b border-line flex justify-between items-center bg-transparent">
          <h3 className="font-bold text-ink flex items-center space-x-2">
            <CalendarDays className="w-5 h-5 text-brass-deep" />
            <span>Daftar Pesanan Masuk</span>
          </h3>
          <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-brass/30 bg-white text-ink w-full sm:w-auto"
            >
              <option value="Semua">Semua Status</option>
              <option value="Menunggu Konfirmasi">Menunggu</option>
              <option value="Dikonfirmasi">Konfirmasi</option>
              <option value="Ditolak">Tolak</option>
            </select>
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-stone absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" placeholder="Cari pemesan..." className="pl-9 pr-4 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-brass/30 w-full sm:w-64 bg-white text-ink placeholder-stone/60" />
              </div>
              <button 
                onClick={loadBookings}
              className="p-2 rounded-lg border border-line text-stone hover:text-ink hover:bg-sand/40 transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={cn("w-4 h-4", loading && "animate-spin text-brass-deep")} />
            </button>
          </div>
          </div>
        </div>
        
        {loading ? (
          <div className="p-12 text-center text-stone/80 animate-pulse">Memuat data...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white text-ink/80 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-bold border-b border-line">Pemesan</th>
                  <th className="px-6 py-4 font-bold border-b border-line">Acara & Lokasi</th>
                  <th className="px-6 py-4 font-bold border-b border-line">Paket & Add-on</th>
                  <th className="px-6 py-4 font-bold border-b border-line">Total (Est)</th>
                  <th className="px-6 py-4 font-bold border-b border-line">Status</th>
                  <th className="px-6 py-4 font-bold border-b border-line text-left">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-ivory transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-ink text-sm">{booking.name}</div>
                      <div className="text-xs text-stone mt-0.5">{booking.whatsapp}</div>
                      <div className="text-[10px] text-stone/80 mt-1">{new Date(booking.created_at).toLocaleString("id-ID")}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-ink/80">{booking.date}</div>
                      <div className="text-xs text-stone truncate max-w-[150px]" title={booking.venue}>{booking.venue}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-ink">{booking.packageName || "N/A"}</div>
                      {booking.themeName && (
                        <div className="text-xs text-brass-deep mt-0.5">+ {booking.themeName}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-ink">{formatIDR(booking.totalPrice)}</div>
                    </td>
                    <td className="px-6 py-4">
                      {renderStatusBadge(booking.status)}
                    </td>
                    <td className="px-6 py-4 text-left">
                      <div className="flex items-center justify-start space-x-2">
                        <button 
                          onClick={() => setSelectedBooking(booking)}
                          className="flex items-center justify-center w-[34px] h-[34px] rounded-lg border border-line text-ink/80 hover:bg-brass/10 hover:text-brass-deep hover:border-brass/50 transition-colors"
                          title="Lihat Detail"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <select
                          value={booking.status}
                          onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                          className="text-xs h-[34px] border border-line rounded-lg px-2 focus:outline-none focus:ring-1 focus:ring-brass/30 bg-white text-ink"
                        >
                          <option value="Menunggu Konfirmasi">Menunggu</option>
                          <option value="Dikonfirmasi">Konfirmasi</option>
                          <option value="Ditolak">Tolak</option>
                        </select>
                        <button 
                          onClick={() => handleDeleteBooking(booking.id)}
                          className="flex items-center justify-center w-[34px] h-[34px] rounded-lg border border-red-500/20 text-red-700 hover:bg-red-500/10 transition-colors"
                          title="Hapus Pesanan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-stone">Belum ada pesanan masuk.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Detail */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-line rounded-3xl p-8 max-w-lg w-full shadow-2xl relative animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setSelectedBooking(null)}
              className="absolute top-6 right-6 text-stone hover:text-ink transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            
            <h2 className="text-2xl font-serif font-medium text-ink mb-6 pr-8">Detail Pesanan</h2>
            
            <div className="space-y-6">
              {/* Pemesan */}
              <div className="flex items-start space-x-3 bg-white p-4 rounded-2xl border border-line">
                <Phone className="w-5 h-5 text-brass-deep mt-0.5" />
                <div>
                  <p className="text-xs text-stone font-bold uppercase tracking-wider mb-1">Data Pemesan</p>
                  <p className="font-bold text-ink text-lg">{selectedBooking.name}</p>
                  <p className="text-ink/80 text-sm mt-0.5">{selectedBooking.whatsapp}</p>
                </div>
              </div>

              {/* Acara & Lokasi */}
              <div className="flex items-start space-x-3 bg-white p-4 rounded-2xl border border-line">
                <MapPin className="w-5 h-5 text-brass-deep mt-0.5" />
                <div>
                  <p className="text-xs text-stone font-bold uppercase tracking-wider mb-1">Acara & Lokasi</p>
                  <p className="font-bold text-ink text-sm">{selectedBooking.date}</p>
                  <p className="text-ink/80 text-sm mt-0.5">{selectedBooking.venue}</p>
                </div>
              </div>

              {/* Paket */}
              <div className="flex items-start space-x-3 bg-white p-4 rounded-2xl border border-line">
                <Music className="w-5 h-5 text-brass-deep mt-0.5" />
                <div className="w-full">
                  <p className="text-xs text-stone font-bold uppercase tracking-wider mb-1">Paket yang Dipilih</p>
                  <div className="flex justify-between items-center">
                    <p className="font-bold text-ink text-sm">{selectedBooking.packageName || "N/A"}</p>
                    <p className="font-bold text-brass-deep">{formatIDR(selectedBooking.totalPrice)}</p>
                  </div>
                  {selectedBooking.themeName && (
                    <p className="text-ink/80 text-xs mt-1">+ {selectedBooking.themeName}</p>
                  )}
                </div>
              </div>

              {/* Catatan Tambahan */}
              <div className="bg-white p-4 rounded-2xl border border-line">
                <p className="text-xs text-stone font-bold uppercase tracking-wider mb-2">Catatan Tambahan & Request</p>
                <p className="text-ink/80 text-sm italic whitespace-pre-wrap leading-relaxed">
                  {selectedBooking.notes || "Tidak ada catatan."}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-line flex justify-end">
              <button 
                onClick={() => setSelectedBooking(null)}
                className="bg-sand/50 hover:bg-sand/60 text-ink px-8 py-3 rounded-xl font-bold text-sm transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
