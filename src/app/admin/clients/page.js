"use client";

import React, { useState, useEffect } from "react";
import { Plus, Globe, Link as LinkIcon, Search, Copy, CheckCircle, RefreshCw, Music } from "lucide-react";
import { api } from "@/lib/api";
import { toast, confirmDialog, promptDialog } from "@/components/ui/feedback";
import themesData from "@/data/themes.json";
import { cn } from "@/lib/utils";
import {
  allowedFramesForPackage,
  clientPackageId,
  getPackage,
  INVITATION_PACKAGES,
  resolvePortraitFrameId,
} from "@/data/invitation-packages";

export default function AdminClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [copiedPortalId, setCopiedPortalId] = useState(null);
  const [copiedPinId, setCopiedPinId] = useState(null);
  const [musicBusy, setMusicBusy] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    groom: "", bride: "", short: "", 
    parentsGroom: "", parentsBride: "",
    themeId: themesData[0].id,
    tier: "premium",
    portraitFrame: "auto",
    eventDateISO: "", // Store the actual YYYY-MM-DD
    akadDate: "", akadTime: "",
    resepsiDate: "", resepsiTime: "", resepsiVenue: "", resepsiAddress: "",
    bgmTitle: "", bgmUrl: "", bgmStart: "",
    bank: "", account: "", accountName: "",
    galleryItems: [{ type: 'url', src: '' }]
  });

  useEffect(() => {
    loadClients();
  }, []);

  async function loadClients() {
    setLoading(true);
    try {
      setClients(await api.admin.getClients());
    } catch (e) {
      toast.error(e.message);
    }
    setLoading(false);
  }

  const handleCopyLink = (slug) => {
    const link = `${window.location.origin}/invite-wedding/${slug}`;
    navigator.clipboard.writeText(link);
    setCopiedId(slug);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyPortalLink = (slug) => {
    const link = `${window.location.origin}/client-portal/${slug}`;
    navigator.clipboard.writeText(link);
    setCopiedPortalId(slug);
    setTimeout(() => setCopiedPortalId(null), 2000);
  };

  const handleCopyPin = (slug, pin) => {
    navigator.clipboard.writeText(pin);
    setCopiedPinId(slug);
    setTimeout(() => setCopiedPinId(null), 2000);
  };

  /** Uploads a licensed MP3/M4A to storage and returns its public URL. */
  const uploadMusic = async (file, busyKey) => {
    if (!file) return null;
    if (file.size > 12 * 1024 * 1024) {
      toast.error("Ukuran audio maksimal 12 MB.");
      return null;
    }
    setMusicBusy(busyKey);
    try {
      const { url } = await api.admin.uploadMusic(file);
      return url;
    } catch (e) {
      toast.error(e.message);
      return null;
    } finally {
      setMusicBusy(null);
    }
  };

  const handleClientMusic = async (client, file) => {
    const url = await uploadMusic(file, client.id);
    if (!url) return;
    const suggested = client.assets?.bgmTitle || file.name.replace(/\.[^.]+$/, "");
    const title = await promptDialog({ title: "Judul lagu", label: "Judul yang tampil di undangan", defaultValue: suggested, placeholder: "Judul – Penyanyi" });
    if (title === null) return;
    try {
      await api.admin.updateClient(client.id, { assets: { bgmUrl: url, bgmTitle: title } });
      setClients((prev) => prev.map((c) => (c.id === client.id ? { ...c, assets: { ...(c.assets || {}), bgmUrl: url, bgmTitle: title } } : c)));
      toast.success("Lagu latar terpasang.");
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleTierChange = async (slug, tier) => {
    const pkg = getPackage(tier);
    if (!(await confirmDialog({ title: `Ubah paket menjadi ${pkg.name}?`, message: "Foto, rekening, dan fitur di luar paket ini akan dipangkas.", confirmLabel: "Ubah paket" }))) return;
    try {
      await api.admin.updateClient(slug, { tier });
    } catch (e) {
      toast.error(e.message);
    }
    await loadClients();
  };

  const handleFrameChange = async (slug, portraitFrame) => {
    try {
      await api.admin.updateClient(slug, { assets: { portraitFrame } });
      setClients((prev) =>
        prev.map((c) => (c.id === slug ? { ...c, assets: { ...(c.assets || {}), portraitFrame } } : c))
      );
      toast.success("Bingkai foto mempelai diperbarui.");
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleActiveUntil = async (client) => {
    const value = await promptDialog({
      title: "Masa tayang undangan",
      label: "Tayang sampai tanggal",
      type: "date",
      defaultValue: client.activeUntil || "",
      hint: "Kosongkan untuk tanpa batas.",
    });
    if (value === null) return;
    try {
      await api.admin.updateClient(client.id, { activeUntil: value.trim() });
    } catch (e) {
      toast.error(e.message);
    }
    await loadClients();
  };

  const handleStatusChange = async (slug, newStatus) => {
    const isConfirmed = await confirmDialog({ title: "Ubah status klien?", message: `Status akan diubah menjadi "${newStatus}".`, confirmLabel: "Ubah status", tone: newStatus === "Diarsipkan" ? "danger" : undefined });
    if (isConfirmed) {
      try {
        await api.admin.updateClient(slug, { status: newStatus });
      } catch (e) {
        toast.error(e.message);
      }
      await loadClients();
    }
  };

  // Gallery Handlers
  const handleGalleryTypeToggle = (index) => {
    setFormData(prev => {
      const items = [...prev.galleryItems];
      items[index].type = items[index].type === 'url' ? 'file' : 'url';
      items[index].src = '';
      return { ...prev, galleryItems: items };
    });
  };

  const handleGallerySrcChange = (index, value) => {
    setFormData(prev => {
      const items = [...prev.galleryItems];
      items[index].src = value;
      return { ...prev, galleryItems: items };
    });
  };

  const handleGalleryFileChange = (index, file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Ukuran foto maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1200;
        let width = img.width;
        let height = img.height;
        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const base64 = canvas.toDataURL("image/jpeg", 0.7);
        handleGallerySrcChange(index, base64);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const addGalleryItem = () => {
    setFormData(prev => ({
      ...prev,
      galleryItems: [...prev.galleryItems, { type: 'url', src: '' }]
    }));
  };

  const removeGalleryItem = (index) => {
    setFormData(prev => {
      const items = [...prev.galleryItems];
      items.splice(index, 1);
      return { ...prev, galleryItems: items };
    });
  };

  const handleDeleteClient = async (slug) => {
    const isConfirmed = await confirmDialog({ title: "Hapus klien ini?", message: "Data undangan, foto, dan ucapan tamu dihapus permanen dan tidak bisa dikembalikan.", confirmLabel: "Hapus permanen", tone: "danger" });
    if (isConfirmed) {
      try {
        await api.admin.deleteClient(slug);
      } catch (e) {
        toast.error(e.message);
      }
      await loadClients();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Auto-generate slug
    const slug = `${formData.groom.toLowerCase().split(' ')[0]}-${formData.bride.toLowerCase().split(' ')[0]}`;
    
    const newClient = {
      id: slug,
      groom: formData.groom,
      bride: formData.bride,
      short: formData.short || `${formData.groom[0]} & ${formData.bride[0]}`,
      parentsGroom: formData.parentsGroom,
      parentsBride: formData.parentsBride,
      themeId: formData.themeId,
      tier: formData.tier,
      eventDateISO: formData.akadDate || formData.resepsiDate || new Date().toISOString().split('T')[0],
      dateStr: formData.akadDate || formData.resepsiDate 
        ? new Date(formData.akadDate || formData.resepsiDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()
        : "-",
      status: 'Aktif',
      akad: { date: formData.akadDate, time: formData.akadTime },
      resepsi: { date: formData.resepsiDate, time: formData.resepsiTime, venue: formData.resepsiVenue, address: formData.resepsiAddress },
      assets: {
        gallery: formData.galleryItems.map(item => item.src).filter(Boolean),
        portraitFrame: resolvePortraitFrameId(formData.portraitFrame, formData.tier),
        bgmTitle: formData.bgmTitle,
        bgmUrl: formData.bgmUrl,
        bgmStart: formData.bgmStart
      },
      gift: {
        bank: formData.bank,
        account: formData.account,
        name: formData.accountName
      }
    };

    try {
      await api.admin.addClient(newClient);
    } catch (e) {
      toast.error(e.message);
      return;
    }
    await loadClients();
    setIsAdding(false);
    
    // Reset
    setFormData({
      groom: "", bride: "", short: "", parentsGroom: "", parentsBride: "",
      themeId: themesData[0].id, tier: "premium", portraitFrame: "auto", akadDate: "", akadTime: "",
      resepsiDate: "", resepsiTime: "", resepsiVenue: "", resepsiAddress: "",
      bgmTitle: "", bgmUrl: "", bgmStart: "", bank: "", account: "", accountName: "",
      galleryItems: [{ type: 'url', src: '' }]
    });
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const q = query.trim().toLowerCase();
  const filteredClients = clients.filter(c => {
    if (q && ![c.id, c.groom, c.bride, c.groomNick, c.brideNick, c.short].some((v) => String(v || '').toLowerCase().includes(q))) return false;
    if (statusFilter === 'Semua') return true;
    return (c.status || 'Aktif') === statusFilter;
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-0 sm:pr-16">
        <div>
          <h1 className="text-3xl font-serif font-medium text-ink tracking-tight">Manajemen Klien Undangan Online</h1>
          <p className="text-stone mt-1 text-sm">Kelola pesanan klien undangan digital dan buat URL undangan unik secara otomatis.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-sand/50 hover:bg-sand/60 text-ink px-6 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm flex items-center space-x-2 border border-line"
        >
          {isAdding ? <span className="px-2">Batal</span> : <><Plus className="w-4 h-4" /><span>Tambah Klien</span></>}
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-8 rounded-3xl border border-line shadow-sm mb-8 animate-in slide-in-from-top-4">
          <h2 className="text-lg font-bold text-ink mb-6 border-b border-line pb-4">Form Klien Baru</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Mempelai */}
              <div className="space-y-4">
                <h3 className="font-semibold text-ink/80 text-sm">A. Data Mempelai</h3>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1">Nama Pria</label>
                  <input aria-label="Nama Pria" required name="groom" value={formData.groom} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink placeholder-stone/60" placeholder="Contoh: Dilan Saputra" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1">Nama Wanita</label>
                  <input aria-label="Nama Wanita" required name="bride" value={formData.bride} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink placeholder-stone/60" placeholder="Contoh: Milea Adnan" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Inisial (Singkat)</label>
                    <input aria-label="Inisial (Singkat)" name="short" value={formData.short} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink placeholder-stone/60" placeholder="D & M" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Tema Desain</label>
                    <select aria-label="Tema Desain" name="themeId" value={formData.themeId} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink">
                      {themesData.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Paket</label>
                    <select aria-label="Paket" name="tier" value={formData.tier} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink">
                      {INVITATION_PACKAGES.map(p => <option key={p.id} value={p.id}>{p.name} · {p.limits.photos} foto · {p.activeMonths} bln</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Bingkai Foto Mempelai</label>
                    <select
                      aria-label="Bingkai Foto Mempelai"
                      name="portraitFrame"
                      value={resolvePortraitFrameId(formData.portraitFrame, formData.tier)}
                      onChange={handleChange}
                      disabled={formData.tier === "premium"}
                      className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink disabled:bg-ivory/70 disabled:text-stone"
                    >
                      {allowedFramesForPackage(formData.tier).map((f) => (
                        <option key={f.id} value={f.id}>{f.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Acara */}
              <div className="space-y-4">
                <h3 className="font-semibold text-ink/80 text-sm">B. Data Acara</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Tanggal Akad</label>
                    <input aria-label="Tanggal Akad" type="date" required name="akadDate" value={formData.akadDate} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Waktu Akad</label>
                    <input aria-label="Waktu Akad" name="akadTime" value={formData.akadTime} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink placeholder-stone/60" placeholder="Contoh: 08.00 - 10.00 WIB" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Tanggal Resepsi</label>
                    <input aria-label="Tanggal Resepsi" type="date" name="resepsiDate" value={formData.resepsiDate} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Waktu Resepsi</label>
                    <input aria-label="Waktu Resepsi" name="resepsiTime" value={formData.resepsiTime} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink placeholder-stone/60" placeholder="Contoh: 11.00 - 14.00 WIB" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1">Lokasi Resepsi</label>
                  <input aria-label="Lokasi Resepsi" name="resepsiVenue" value={formData.resepsiVenue} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line focus:ring-2 focus:ring-brass/30 text-sm bg-white text-ink placeholder-stone/60" placeholder="Contoh: Gedung Sate" />
                </div>
              </div>

              {/* Aset & Media */}
              <div className="space-y-4">
                <h3 className="font-semibold text-ink/80 text-sm border-b border-line pb-2">C. Aset & Media (Opsional)</h3>
                
                {/* BGM */}
                <div className="space-y-3 p-4 rounded-xl bg-ivory/60 border border-line">
                  <h4 className="font-bold text-xs text-brass-deep uppercase tracking-wider">Musik Latar (BGM)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-stone mb-1">Judul Lagu</label>
                      <input aria-label="Judul Lagu" name="bgmTitle" value={formData.bgmTitle} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-line text-xs bg-white text-ink placeholder-stone/60" placeholder="Contoh: A Thousand Years" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone mb-1">URL Tautan Lagu</label>
                      <input aria-label="URL Tautan Lagu" name="bgmUrl" value={formData.bgmUrl} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-line text-xs bg-white text-ink placeholder-stone/60" placeholder="https://... atau unggah di bawah" />
                      <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-brass-deep hover:underline">
                        <Music className="h-3.5 w-3.5" />
                        {musicBusy === "form" ? "Mengunggah..." : "Unggah MP3/M4A (maks 12 MB)"}
                        <input
                          type="file"
                          accept="audio/mpeg,audio/mp4,.mp3,.m4a"
                          className="sr-only"
                          disabled={musicBusy === "form"}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            const url = await uploadMusic(file, "form");
                            if (url) setFormData((prev) => ({ ...prev, bgmUrl: url, bgmTitle: prev.bgmTitle || file.name.replace(/\.[^.]+$/, "") }));
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone mb-1">Mulai dari Detik Ke-</label>
                    <input aria-label="Mulai dari Detik Ke-" name="bgmStart" value={formData.bgmStart} onChange={handleChange} className="w-full md:w-1/2 px-3 py-2 rounded-lg border border-line text-xs bg-white text-ink placeholder-stone/60" placeholder="Contoh: 01:15" />
                  </div>
                </div>

                {/* Gallery */}
                <div className="space-y-3 p-4 rounded-xl bg-ivory/60 border border-line">
                  <h4 className="font-bold text-xs text-brass-deep uppercase tracking-wider">Foto Galeri Pre-Wedding</h4>
                  <p className="text-[10px] text-stone mb-2">Tambahkan foto menggunakan URL atau unggah file langsung (Otomatis dikompresi agar ringan).</p>
                  
                  <div className="space-y-3">
                    {formData.galleryItems.map((item, index) => (
                      <div key={index} className="p-3 rounded-lg border border-line bg-ivory/70 space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-[11px] font-bold text-ink/80">Foto {index + 1}</label>
                          <div className="flex space-x-2">
                            <button type="button" onClick={() => handleGalleryTypeToggle(index)} className="text-[10px] bg-white hover:bg-sand/40 px-2 py-1 rounded text-ink/80 transition-colors">
                              Ubah Tipe: {item.type === 'url' ? 'URL Link' : 'File Lokal'}
                            </button>
                            {formData.galleryItems.length > 1 && (
                              <button type="button" onClick={() => removeGalleryItem(index)} className="text-[10px] bg-red-500/10 text-red-700 px-2 py-1 rounded hover:bg-red-500/20 transition-colors">
                                Hapus
                              </button>
                            )}
                          </div>
                        </div>
                        
                        {item.type === 'url' ? (
                          <input 
                            type="text" 
                            value={item.src} 
                            onChange={(e) => handleGallerySrcChange(index, e.target.value)} 
                            placeholder="https://..." 
                            className="w-full px-3 py-2 rounded-lg border border-line text-xs bg-white text-ink placeholder-stone/60" 
                          />
                        ) : (
                          <div className="space-y-2">
                            <input 
                              type="file" 
                              accept="image/png, image/jpeg" 
                              onChange={(e) => handleGalleryFileChange(index, e.target.files[0])} 
                              className="block w-full text-xs text-stone file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-semibold file:bg-sand/60 file:text-ink hover:file:bg-sand" 
                            />
                            {item.src && <div className="text-[10px] text-green-800 flex items-center space-x-1"><CheckCircle className="w-3 h-3" /><span>Gambar tersimpan (dikompresi)</span></div>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <button 
                    type="button" 
                    onClick={addGalleryItem} 
                    className="w-full py-2.5 mt-2 border border-dashed border-line rounded-lg text-xs font-bold text-stone hover:text-ink hover:border-ink/40 transition-colors flex items-center justify-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Foto Lainnya</span>
                  </button>
                </div>
              </div>

              {/* Angpao / Gift */}
              <div className="space-y-4">
                <h3 className="font-semibold text-ink/80 text-sm">D. Angpao / Gift (Opsional)</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Nama Bank / e-Wallet</label>
                    <input aria-label="Nama Bank / e-Wallet" name="bank" value={formData.bank} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line text-sm bg-white text-ink placeholder-stone/60" placeholder="BCA / GoPay" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Nomor Rekening</label>
                    <input aria-label="Nomor Rekening" name="account" value={formData.account} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line text-sm bg-white text-ink placeholder-stone/60" placeholder="1234567890" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1">Atas Nama</label>
                  <input aria-label="Atas Nama" name="accountName" value={formData.accountName} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-line text-sm bg-white text-ink placeholder-stone/60" placeholder="Dilan Saputra" />
                </div>
              </div>

            </div>
            
            <div className="border-t border-line pt-6 flex justify-end">
              <button type="submit" className="bg-brass hover:bg-[#c9a35b] text-navy px-8 py-3 rounded-xl font-bold text-sm shadow-md transition-all">
                Buat Undangan Sekarang
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List Klien */}
      <div className="bg-white rounded-3xl border border-line shadow-sm overflow-hidden">
        <div className="p-6 border-b border-line flex flex-col sm:flex-row justify-between items-start sm:items-center bg-transparent gap-4">
          <h3 className="font-bold text-ink flex items-center space-x-2">
            <Globe className="w-5 h-5 text-brass-deep" />
            <span>Daftar Semua Klien</span>
          </h3>
          <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
            <select 
              aria-label="Saring status klien"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-brass/30 bg-white text-ink w-full sm:w-auto"
            >
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
              <option value="Diarsipkan">Diarsipkan</option>
            </select>
            <div className="relative w-full sm:w-auto flex items-center space-x-2">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-stone absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Cari klien" placeholder="Cari nama mempelai atau alamat..." className="pl-9 pr-4 py-2 rounded-lg border border-line text-sm focus:outline-none focus:ring-2 focus:ring-brass/30 w-full sm:w-64 bg-white text-ink placeholder-stone/60" />
              </div>
              <button 
                onClick={loadClients}
                className="p-2 rounded-lg border border-line text-stone hover:text-ink hover:bg-sand/40 transition-colors"
                title="Muat ulang data" aria-label="Muat ulang data"
              >
                <RefreshCw className={cn("w-4 h-4", loading && "animate-spin text-brass-deep")} />
              </button>
            </div>
          </div>
        </div>
        
        {loading ? (
          <div className="p-12 text-center text-stone animate-pulse">Memuat data...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white text-ink/80 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-bold border-b border-line">ID / Slug</th>
                  <th className="px-6 py-4 font-bold border-b border-line">Nama Mempelai</th>
                  <th className="px-6 py-4 font-bold border-b border-line">Paket & Masa Aktif</th>
                  <th className="px-6 py-4 font-bold border-b border-line">PIN Portal</th>
                  <th className="px-6 py-4 font-bold border-b border-line">Status</th>
                  <th className="px-6 py-4 font-bold border-b border-line text-left">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-ivory transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs text-stone bg-ivory/70 px-2 py-1 rounded inline-block">{client.id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-ink text-sm">{client.short || `${client.groomNick || client.groom || ""} & ${client.brideNick || client.bride || ""}`}</div>
                      <div className="text-xs text-stone">{client.dateStr}</div>
                      <label
                        className="mt-1 inline-flex max-w-[220px] cursor-pointer items-center gap-1 text-[11px] text-stone hover:text-ink"
                        title="Unggah lagu latar (MP3/M4A)"
                      >
                        <Music className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {musicBusy === client.id ? "Mengunggah..." : client.assets?.bgmUrl ? client.assets.bgmTitle || "Lagu terpasang" : "Pasang lagu latar"}
                        </span>
                        <input
                          type="file"
                          accept="audio/mpeg,audio/mp4,.mp3,.m4a"
                          className="sr-only"
                          disabled={musicBusy === client.id}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            handleClientMusic(client, file);
                          }}
                        />
                      </label>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={clientPackageId(client, themesData)}
                        onChange={(e) => handleTierChange(client.id, e.target.value)}
                        className="px-2 py-1.5 border border-line rounded-lg bg-white text-ink text-xs font-semibold"
                        aria-label={`Paket ${client.short || client.id}`}
                      >
                        {INVITATION_PACKAGES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      {clientPackageId(client, themesData) !== "premium" && (
                        <select
                          value={resolvePortraitFrameId(client.assets?.portraitFrame, clientPackageId(client, themesData))}
                          onChange={(e) => handleFrameChange(client.id, e.target.value)}
                          className="ml-1.5 px-2 py-1.5 border border-line rounded-lg bg-ivory/70 text-ink text-xs"
                          aria-label={`Bingkai foto ${client.short || client.id}`}
                          title="Bingkai foto mempelai"
                        >
                          {allowedFramesForPackage(clientPackageId(client, themesData)).map((f) => (
                            <option key={f.id} value={f.id}>Bingkai: {f.label}</option>
                          ))}
                        </select>
                      )}
                      <button
                        type="button"
                        onClick={() => handleActiveUntil(client)}
                        className={cn(
                          "mt-1 block text-[11px] underline underline-offset-2",
                          client.activeUntil && client.activeUntil < new Date().toISOString().slice(0, 10) ? "text-red-700" : "text-stone hover:text-ink"
                        )}
                        title="Ubah masa aktif"
                      >
                        {client.activeUntil ? `Tayang s/d ${client.activeUntil}` : client.status === "Aktif" ? "Tanpa batas" : "Mulai saat diaktifkan"}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <div className="font-mono text-sm tracking-widest text-brass-deep bg-brass/10 px-3 py-1.5 rounded-lg inline-block font-bold">
                          {client.pin || '------'}
                        </div>
                        <button 
                          onClick={() => handleCopyPin(client.id, client.pin)}
                          className="p-1.5 rounded-lg border border-line text-stone hover:bg-sand/40 hover:text-ink transition-colors"
                          title="Salin PIN"
                        >
                          {copiedPinId === client.id ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        client.status === 'Diarsipkan' ? 'bg-slate-500/10 text-stone border border-slate-500/20' : 
                        client.status === 'Nonaktif' ? 'bg-yellow-500/10 text-amber-700 border border-yellow-500/20' :
                        'bg-green-500/10 text-green-800 border border-green-500/20'}`}>
                        {client.status || 'Aktif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleCopyLink(client.id)}
                          disabled={client.status === 'Diarsipkan' || client.status === 'Nonaktif'}
                          className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border text-xs font-semibold ${client.status === 'Diarsipkan' || client.status === 'Nonaktif' ? 'border-line text-stone cursor-not-allowed' : 'border-line text-ink/80 hover:bg-sand/40 transition-colors'}`}
                          title={client.status === 'Diarsipkan' || client.status === 'Nonaktif' ? 'Undangan dinonaktifkan/diarsipkan' : 'Salin Link Undangan Publik'}
                        >
                          {copiedId === client.id ? <CheckCircle className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === client.id ? 'Tersalin!' : 'Undangan'}</span>
                        </button>
                        <button 
                          onClick={() => handleCopyPortalLink(client.id)}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-brass/30 text-brass-deep hover:bg-brass/10 transition-colors text-xs font-semibold"
                          title="Salin Link Akses Portal Klien"
                        >
                          {copiedPortalId === client.id ? <CheckCircle className="w-3.5 h-3.5 text-green-500" /> : <Globe className="w-3.5 h-3.5" />}
                          <span>{copiedPortalId === client.id ? 'Tersalin!' : 'Portal'}</span>
                        </button>
                        <select
                          aria-label={`Status ${client.short || client.id}`}
                          value={client.status || 'Aktif'}
                          onChange={(e) => handleStatusChange(client.id, e.target.value)}
                          className="px-2 py-1.5 border border-line rounded-lg focus:outline-none focus:ring-1 focus:ring-brass/30 bg-white text-ink text-xs font-semibold"
                        >
                          <option value="Aktif">Aktif</option>
                          <option value="Nonaktif">Nonaktif</option>
                          <option value="Diarsipkan">Arsipkan</option>
                        </select>
                        <button 
                          onClick={() => handleDeleteClient(client.id)}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-red-500/20 text-red-700 hover:bg-red-500/10 transition-colors text-xs font-semibold"
                          title="Hapus Klien Permanen"
                        >
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredClients.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-10 text-center text-stone">
                      {clients.length === 0 ? "Belum ada klien undangan." : "Tidak ada klien yang cocok dengan pencarian atau filter ini."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
