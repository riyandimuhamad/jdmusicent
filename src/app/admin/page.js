"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Users, UserCheck, UserX, Activity, CalendarDays, Globe, Clock } from "lucide-react";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await api.admin.dashboard();
        setStats(data.stats);
        setActivities(data.activities);
      } catch (e) {
        setError(e.message);
      }
      setLoading(false);
    };
    
    fetchData();
  }, []);

  if (loading) return <div className="text-center py-20 font-bold text-stone">Memuat data...</div>;
  if (error || !stats) return <div className="text-center py-20 font-bold text-red-700">{error || "Data belum bisa dimuat."}</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="font-serif font-medium text-3xl text-ink">Ringkasan</h1>
        <p className="text-stone mt-1">Pantau statistik kehadiran tamu undangan Anda secara real-time.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Live Band Bookings */}
        <div className="bg-white p-6 rounded-3xl border border-line shadow-sm flex flex-col justify-between hover:border-ink/30 transition-colors">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-brass/10 text-brass-deep flex items-center justify-center">
              <CalendarDays className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-stone">Total Pesanan Band</p>
              <p className="font-serif font-medium text-4xl text-ink mt-1">{stats.bookings.total}</p>
            </div>
          </div>
          <div className="text-xs font-medium text-stone bg-ivory/70 py-2.5 px-4 rounded-xl flex items-center justify-between">
            <span>Menunggu Konfirmasi</span>
            <span className="font-bold text-amber-700 text-sm bg-yellow-400/10 px-2 py-0.5 rounded-md">{stats.bookings.pending}</span>
          </div>
        </div>

        {/* Clients */}
        <div className="bg-white p-6 rounded-3xl border border-line shadow-sm flex flex-col justify-between hover:border-ink/30 transition-colors">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 text-purple-700 flex items-center justify-center">
              <Globe className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-stone">Klien Undangan Aktif</p>
              <p className="font-serif font-medium text-4xl text-ink mt-1">{stats.clients.total}</p>
            </div>
          </div>
          <div className="text-xs font-medium text-stone bg-ivory/70 py-2.5 px-4 rounded-xl flex items-center justify-between">
            <span>Total Klien Terdaftar</span>
            <span className="font-bold text-purple-700 text-sm bg-purple-400/10 px-2 py-0.5 rounded-md">{stats.clients.total}</span>
          </div>
        </div>

        {/* RSVP Total */}
        <div className="bg-white p-6 rounded-3xl border border-line shadow-sm flex flex-col justify-between hover:border-ink/30 transition-colors">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-700 flex items-center justify-center">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-stone">Total RSVP Masuk</p>
              <p className="font-serif font-medium text-4xl text-ink mt-1">{stats.rsvps.total}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex-1 text-xs font-medium text-stone bg-ivory/70 py-2.5 px-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <UserCheck className="w-3.5 h-3.5 text-green-700" />
                <span>Hadir</span>
              </div>
              <span className="font-bold text-green-700 text-sm bg-green-400/10 px-2 py-0.5 rounded-md">{stats.rsvps.attending}</span>
            </div>
            <div className="flex-1 text-xs font-medium text-stone bg-ivory/70 py-2.5 px-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <UserX className="w-3.5 h-3.5 text-red-700" />
                <span>Tidak</span>
              </div>
              <span className="font-bold text-red-700 text-sm bg-red-400/10 px-2 py-0.5 rounded-md">{stats.rsvps.absent}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-line shadow-sm">
        <div className="flex items-center space-x-3 mb-4 border-b border-line pb-4">
          <Activity className="w-5 h-5 text-brass-deep" />
          <h2 className="font-serif font-medium text-lg text-ink">Aktivitas Terkini</h2>
        </div>
        <div className="space-y-2">
          {activities.length > 0 ? (
            activities.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-4 py-3 px-4 rounded-2xl bg-transparent hover:bg-ivory transition-colors group">
                <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${activity.type === 'booking' ? 'bg-brass/10 text-brass-deep group-hover:bg-brass/20' : 'bg-blue-500/10 text-blue-700 group-hover:bg-blue-500/20'} transition-colors`}>
                  {activity.type === 'booking' ? <CalendarDays className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-ink truncate">{activity.title}</h4>
                  <p className="text-xs text-stone truncate mt-0.5">{activity.description}</p>
                </div>
                <div className="flex items-center space-x-1.5 text-stone/80 text-xs font-medium bg-ivory/70 px-3 py-1.5 rounded-lg flex-shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{new Date(activity.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-stone/80 text-center py-6">Belum ada aktivitas yang tercatat.</p>
          )}
        </div>
      </div>
    </div>
  );
}
