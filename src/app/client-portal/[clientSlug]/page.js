"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { toast } from "@/components/ui/feedback";
import { getThemeDesign } from "@/data/theme-designs";
import { getPackage, resolvePortraitFrameId, SONG_LIST } from "@/data/invitation-packages";
import FramePicker from "@/components/invitations/FramePicker";
import { Download, RefreshCw, Users, UserCheck, UserX, Copy, CheckCircle, Link as LinkIcon, Edit, Save, Plus, Trash2, Calendar, MapPin, Music, Heart } from "lucide-react";

const ADMIN_WA = process.env.NEXT_PUBLIC_ADMIN_WA || "6285147746761";

export default function ClientPortal() {
  const params = useParams();
  const clientSlug = params.clientSlug;

  const [clientData, setClientData] = useState(null);
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [error, setError] = useState("");
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Link Generator State
  const [guestName, setGuestName] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [copied, setCopied] = useState(false);

  // Form State
  const [activeTab, setActiveTab] = useState("dashboard"); // 'dashboard' | 'form'
  const [formData, setFormData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [status, setStatus] = useState("ok"); // 'ok' | 'missing' | 'archived' | 'error'
  const [uploadingIndex, setUploadingIndex] = useState(null);

  const applyClient = (cData) => {
    setClientData(cData);
    // Map nested DB schema to flat form state
    setFormData({
      groom: cData.groom || '', bride: cData.bride || '', short: cData.short || '',
      parentsGroom: cData.parentsGroom || '', parentsBride: cData.parentsBride || '',
      photoGroom: cData.assets?.photoGroom || '',
      photoBride: cData.assets?.photoBride || '',
      portraitFrame: cData.assets?.portraitFrame || 'auto',
      akadDate: cData.akad?.date || '', akadTime: cData.akad?.time || '',
      resepsiDate: cData.resepsi?.date || '', resepsiTime: cData.resepsi?.time || '',
      resepsiVenue: cData.resepsi?.venue || '', resepsiAddress: cData.resepsi?.address || '', mapUrl: cData.resepsi?.mapUrl || '',
      bgmTitle: cData.assets?.bgmTitle || '', bgmUrl: cData.assets?.bgmUrl || '', bgmRef: cData.assets?.bgmRef || '', bgmStart: cData.assets?.bgmStart || '',
      bank: cData.gift?.bank || '', account: cData.gift?.account || '', accountName: cData.gift?.name || '',
      extraAccounts: [0, 1].map((i) => ({
        bank: cData.gifts?.[i]?.bank || '', account: cData.gifts?.[i]?.account || '', name: cData.gifts?.[i]?.name || '',
      })),
      giftAddress: cData.gift?.address || '', qris: cData.gift?.qris || '',
      story: Array.isArray(cData.story) ? cData.story.map((x) => ({ date: x.date || '', title: x.title || '', text: x.text || '' })) : [],
      videoUrl: cData.assets?.videoUrl || '',
      livestreamUrl: cData.livestream?.url || '', livestreamLabel: cData.livestream?.label || '',
      galleryItems: cData.assets?.gallery?.length > 0 ? cData.assets.gallery.map(url => ({ type: 'url', src: url })) : []
    });
  };

  // The PIN is checked on the server, which keeps the session in an httpOnly cookie.
  // Nothing about the couple is sent to the browser before the PIN is accepted.
  const showPortal = (res) => {
    if (!res) setStatus("missing");
    else if (res.archived) setStatus("archived");
    else if (res.needsPin) {
      setStatus("ok");
      setIsAuthenticated(false);
    } else {
      setStatus("ok");
      applyClient(res.client);
      setGuests(res.guests);
      setIsAuthenticated(true);
    }
    setLoading(false);
  };
  const portalFailed = () => {
    setStatus("error");
    setLoading(false);
  };
  const loadPortal = () => api.portal.load(clientSlug).then(showPortal, portalFailed);

  useEffect(() => {
    api.portal.load(clientSlug).then(showPortal, portalFailed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientSlug]);

  // Refresh the guest book while the portal is open.
  useEffect(() => {
    if (!isAuthenticated || !clientSlug) return;

    const fetchGuestsPeriodically = async () => {
      if (document.hidden) return;
      const res = await api.portal.load(clientSlug).catch(() => null);
      if (res?.guests) setGuests(res.guests);
      else if (res?.needsPin) setIsAuthenticated(false);
    };

    const interval = setInterval(fetchGuestsPeriodically, 15000);

    return () => clearInterval(interval);
  }, [isAuthenticated, clientSlug]);

  const pkg = getPackage(clientData?.tier);
  const themeDesign = getThemeDesign(clientData?.themeId);
  const [guestSession, setGuestSession] = useState("");

  const handleGenerateLink = (e) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    // Replace spaces with + for the URL query param
    const formattedName = guestName.trim().replace(/\s+/g, '+');
    const sessionParam = pkg.features.sessions && guestSession ? `&sesi=${guestSession}` : "";
    const link = `${window.location.origin}/invite-wedding/${clientSlug}?to=${formattedName}${sessionParam}`;
    setGeneratedLink(link);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.portal.login(clientSlug, pinInput.trim());
    } catch (err) {
      setError(err.message);
      return;
    }
    setLoginSuccess(true);
    await loadPortal();
  };

  const handleLogout = async () => {
    await api.portal.logout(clientSlug).catch(() => {});
    setIsAuthenticated(false);
    setClientData(null);
    setGuests([]);
    setPinInput("");
    setLoginSuccess(false);
  };

  const exportGuests = () => {
    const cell = (v) => {
      let x = String(v ?? "");
      if (/^[=+\-@\t\r]/.test(x)) x = `'${x}`;
      return `"${x.replace(/"/g, '""')}"`;
    };
    const rows = [
      ["Nama", "Kehadiran", "Ucapan", "Waktu"],
      ...guests.map((g) => [g.name, g.status === "hadir" ? "Hadir" : "Tidak hadir", g.message || "", new Date(g.created_at).toLocaleString("id-ID")]),
    ];
    // BOM so Excel reads the Indonesian text as UTF-8.
    const blob = new Blob(["\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Daftar_Tamu_${clientSlug}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const setExtraAccount = (i, field, value) => {
    setFormData((prev) => {
      const list = prev.extraAccounts.map((x, j) => (j === i ? { ...x, [field]: value } : x));
      return { ...prev, extraAccounts: list };
    });
  };

  const setStory = (i, field, value) => {
    setFormData((prev) => ({ ...prev, story: prev.story.map((x, j) => (j === i ? { ...x, [field]: value } : x)) }));
  };

  const handleCouplePhotoUpload = async (field, file) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      toast.error("Ukuran file terlalu besar. Maksimal 25 MB.");
      return;
    }
    try {
      setUploadingIndex(field);
      const { url } = await api.portal.upload(clientSlug, file);
      setFormData((prev) => ({ ...prev, [field]: url }));
    } catch (err) {
      toast.error(err.message || "Gagal mengunggah foto mempelai.");
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleQrisUpload = async (file) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      toast.error("Ukuran file terlalu besar. Maksimal 25 MB.");
      return;
    }
    try {
      setUploadingIndex("qris");
      const { url } = await api.portal.upload(clientSlug, file);
      setFormData((prev) => ({ ...prev, qris: url }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveData = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    // Convert flat form back to nested DB schema
    const nestedData = {
      groom: formData.groom, bride: formData.bride, short: formData.short,
      parentsGroom: formData.parentsGroom, parentsBride: formData.parentsBride,
      akad: { date: formData.akadDate, time: formData.akadTime },
      resepsi: { date: formData.resepsiDate, time: formData.resepsiTime, venue: formData.resepsiVenue, address: formData.resepsiAddress, mapUrl: formData.mapUrl },
      assets: {
        gallery: (formData.galleryItems || []).map(item => item.src).filter(Boolean),
        photoGroom: formData.photoGroom || "",
        photoBride: formData.photoBride || "",
        portraitFrame: resolvePortraitFrameId(formData.portraitFrame, pkg.id),
        bgmTitle: formData.bgmTitle, bgmRef: formData.bgmRef, bgmStart: formData.bgmStart
      },
      gift: {
        bank: formData.bank, account: formData.account, name: formData.accountName,
        ...(pkg.features.giftAddress ? { address: formData.giftAddress } : {}),
        ...(pkg.features.qris ? { qris: formData.qris } : {}),
      },
      gifts: formData.extraAccounts.slice(0, pkg.limits.accounts - 1).filter((g) => g.account),
      ...(pkg.features.story ? { story: formData.story.filter((x) => x.title || x.text) } : {}),
      ...(pkg.features.livestream ? { livestream: { url: formData.livestreamUrl, label: formData.livestreamLabel } } : {}),
    };
    if (pkg.features.video) nestedData.assets.videoUrl = formData.videoUrl;

    try {
      const res = await api.portal.save(clientSlug, nestedData);
      applyClient(res.client);
    } catch (err) {
      setIsSaving(false);
      if (err.status === 401) setIsAuthenticated(false);
      toast.error(err.message);
      return;
    }
    setIsSaving(false);
    toast.success("Tersimpan. Undangan Anda langsung diperbarui.");
  };

  // Gallery handlers
  const handleGallerySrcChange = (index, value) => {
    setFormData(prev => {
      const items = [...(prev.galleryItems || [])];
      items[index] = { ...items[index], src: value };
      return { ...prev, galleryItems: items };
    });
  };

  const addGalleryItem = () => {
    if ((formData.galleryItems || []).length >= pkg.limits.photos) return;
    setFormData(prev => ({
      ...prev,
      galleryItems: [...(prev.galleryItems || []), { type: 'url', src: '' }]
    }));
  };

  const handleFileUpload = async (index, file) => {
    if (!file) return;
    
    // Photos are shrunk in the browser before upload (lib/compress-image), so camera photos are fine.
    if (file.size > 25 * 1024 * 1024) {
      toast.error("Ukuran file terlalu besar. Maksimal 25 MB.");
      return;
    }

    try {
      setUploadingIndex(index);
      // The server checks the session, size and file type, and picks the file name.
      const { url: publicUrl } = await api.portal.upload(clientSlug, file);
      
      setFormData(prev => {
        const items = [...(prev.galleryItems || [])];
        items[index] = { ...items[index], src: publicUrl };
        return { ...prev, galleryItems: items };
      });
    } catch (err) {
      toast.error(err.message || "Gagal mengunggah foto. Pastikan formatnya JPG, PNG, atau WebP.");
    } finally {
      setUploadingIndex(null);
    }
  };

  const removeGalleryItem = (index) => {
    setFormData(prev => {
      const items = [...(prev.galleryItems || [])];
      items.splice(index, 1);
      return { ...prev, galleryItems: items };
    });
  };

  if (loading) return <div className="text-center py-20 animate-pulse text-stone">Memuat Portal Klien...</div>;

  if (status === "error") {
    return (
      <div className="text-center py-20 space-y-4">
        <div className="text-red-700 font-bold">Portal belum bisa dimuat. Periksa koneksi lalu muat ulang halaman.</div>
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="text-center py-20 space-y-4">
        <h1 className="font-serif text-3xl text-brass-deep font-medium">404</h1>
        <div className="text-red-700 font-bold">Klien tidak ditemukan atau portal dinonaktifkan.</div>
      </div>
    );
  }

  if (status === "archived") {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="bg-red-500/10 p-8 rounded-3xl border border-red-500/20 shadow-lg max-w-lg w-full text-center">
          <div className="w-16 h-16 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="font-serif font-medium text-2xl text-ink mb-2">Akses Ditangguhkan</h1>
          <p className="text-red-700 text-sm mb-6 leading-relaxed">Mohon maaf, akses ke portal ini sedang ditangguhkan. Silakan hubungi admin untuk menyelesaikan kelengkapan administrasi Anda.</p>
          <a href={`https://wa.me/${ADMIN_WA}`} target="_blank" rel="noopener noreferrer" className="inline-block px-6 py-2.5 rounded-lg bg-red-500/20 text-red-700 hover:bg-red-500 hover:text-white transition-colors font-bold text-sm">
            Hubungi Admin
          </a>
        </div>
      </div>
    );
  }

  const attendingCount = guests.filter(g => g.status === 'hadir').length;
  const absentCount = guests.filter(g => g.status === 'tidak').length;

  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-white p-8 rounded-3xl border border-line shadow-lg max-w-md w-full text-center">
          <div className="w-16 h-16 bg-brass/10 text-brass-deep rounded-full flex items-center justify-center mx-auto mb-6">
            <UserCheck className="w-8 h-8" />
          </div>
          <h1 className="font-serif font-medium text-2xl text-ink mb-2">Portal Klien Terkunci</h1>
          <p className="text-stone text-sm mb-8">Silakan masukkan PIN keamanan 6-digit yang diberikan oleh Admin untuk mengakses data Anda.</p>

          {loginSuccess ? (
            <div className="py-6 flex flex-col items-center justify-center animate-in zoom-in duration-300">
              <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
              <p className="text-ink font-bold text-lg">Akses Disetujui!</p>
              <p className="text-stone text-sm mt-1 animate-pulse">Membuka Portal Klien...</p>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-stone mb-1">PIN Portal Klien</label>
                <input aria-label="PIN Portal Klien"
                  type="password"
                  maxLength="6"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-4 py-3 rounded-xl border border-line bg-ivory/70 text-ink text-center text-2xl tracking-[0.5em] pl-[calc(1rem+0.5em)] focus:outline-none focus:ring-2 focus:ring-brass/30"
                  required
                />
              </div>
              {error && <p className="text-red-700 text-xs text-center font-bold">{error}</p>}
              <button type="submit" className="w-full py-3 rounded-xl bg-brass hover:bg-[#c9a35b] text-navy font-bold tracking-wide text-sm transition-all shadow-md mt-4">
                Akses Portal
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 border-b border-line pb-6">
        <div>
          <h1 className="font-serif font-medium text-3xl text-ink">Halaman Pernikahan Anda</h1>
          <p className="text-stone mt-1">Selamat datang, {clientData?.short || [clientData?.groomNick || clientData?.groom, clientData?.brideNick || clientData?.bride].filter(Boolean).join(" & ")}. Kelola tamu dan lengkapi data undangan Anda.</p>
          <p className="mt-2 text-xs text-brass-deep">
            Paket {pkg.name}
            {clientData?.activeUntil ? ` · tayang sampai ${new Date(clientData.activeUntil + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}` : ""}
          </p>
        </div>
        <button onClick={handleLogout} className="px-4 py-2 rounded-lg bg-red-500/10 text-red-700 border border-red-500/20 hover:bg-red-500/20 transition-colors text-xs font-bold whitespace-nowrap">
          Keluar
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 bg-ivory/70 p-1.5 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'dashboard' ? 'bg-sand/50 text-ink shadow-sm' : 'text-stone hover:text-ink hover:bg-ivory'}`}
        >
          <Users className="w-4 h-4" />
          <span>Buku Tamu</span>
        </button>
        <button
          onClick={() => setActiveTab("form")}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'form' ? 'bg-sand/50 text-ink shadow-sm' : 'text-stone hover:text-ink hover:bg-ivory'}`}
        >
          <Edit className="w-4 h-4" />
          <span>Ubah Data Undangan</span>
        </button>
      </div>

      {activeTab === "dashboard" ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-line shadow-sm flex items-center space-x-4">
              <div className="w-14 h-14 bg-blue-500/10 text-blue-700 rounded-2xl flex items-center justify-center">
                <Users className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm text-stone font-medium">Total Respon RSVP</p>
                <p className="font-serif text-3xl text-ink font-bold">{guests.length}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-line shadow-sm flex items-center space-x-4">
              <div className="w-14 h-14 bg-green-500/10 text-green-800 rounded-2xl flex items-center justify-center">
                <UserCheck className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm text-stone font-medium">Tamu Hadir</p>
                <p className="font-serif text-3xl text-ink font-bold">{attendingCount}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-line shadow-sm flex items-center space-x-4">
              <div className="w-14 h-14 bg-red-500/10 text-red-700 rounded-2xl flex items-center justify-center">
                <UserX className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm text-stone font-medium">Tamu Tidak Hadir</p>
                <p className="font-serif text-3xl text-ink font-bold">{absentCount}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Generate Link Panel */}
            <div className="bg-gradient-to-br from-ivory to-sand/40 p-6 rounded-3xl border border-line shadow-sm h-fit lg:col-span-1">
              <h2 className="font-bold text-lg text-ink mb-4 flex items-center space-x-2">
                <LinkIcon className="w-5 h-5 text-brass-deep" />
                <span>Buat Link Undangan</span>
              </h2>
              <p className="text-xs text-stone mb-6">Masukkan nama tamu yang ingin Anda undang untuk mendapatkan link khusus.</p>

              <form onSubmit={handleGenerateLink} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone mb-1">Nama Tamu</label>
                  <input aria-label="Nama Tamu"
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full px-4 py-3 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brass/30"
                  />
                </div>
                {pkg.features.sessions && (
                  <div>
                    <label className="block text-xs font-bold text-stone mb-1">Sesi yang ditampilkan</label>
                    <select aria-label="Sesi yang ditampilkan" value={guestSession} onChange={(e) => setGuestSession(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-line bg-white text-ink text-sm">
                      <option value="">Semua acara</option>
                      <option value="akad">Hanya akad / pemberkatan</option>
                      <option value="resepsi">Hanya resepsi</option>
                    </select>
                  </div>
                )}
                <button type="submit" className="w-full py-3 rounded-xl bg-brass text-navy font-bold tracking-wide text-sm hover:bg-yellow-400 transition-colors">
                  Buat Link
                </button>
              </form>

              {generatedLink && (
                <div className="mt-6 p-4 bg-ivory rounded-xl border border-brass/40 animate-in fade-in">
                  <p className="text-[10px] font-bold text-brass-deep uppercase tracking-widest mb-2">Link Berhasil Dibuat:</p>
                  <div className="break-all text-xs text-ink/80 font-mono mb-3 p-2 bg-navy/50 rounded border border-line">
                    {generatedLink}
                  </div>
                  <button
                    onClick={copyLink}
                    className={`w-full py-2.5 rounded-lg text-xs font-bold flex items-center justify-center space-x-2 transition-colors ${copied ? 'bg-green-500 text-white' : 'bg-sand/50 hover:bg-sand/60 text-white'}`}
                  >
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Tersalin ke Clipboard!' : 'Salin Link'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* RSVP Table */}
            <div className="bg-white rounded-3xl border border-line shadow-sm lg:col-span-2 overflow-hidden flex flex-col">
              <div className="p-6 border-b border-line flex justify-between items-center bg-ivory/50">
                <h2 className="font-bold text-ink">Daftar Kehadiran (RSVP)</h2>
                {pkg.features.guestExport && guests.length > 0 && (
                  <button type="button" onClick={exportGuests} className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink hover:border-brass">
                    <Download className="w-3.5 h-3.5" /> Unduh Excel
                  </button>
                )}
              </div>
              <div className="flex-1 overflow-x-auto custom-scrollbar">
                {guests.length > 0 ? (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white text-ink/80 text-xs uppercase tracking-wider">
                        <th className="px-6 py-4 font-bold border-b border-line w-1/4">Nama Tamu</th>
                        <th className="px-6 py-4 font-bold border-b border-line w-1/6">Status</th>
                        <th className="px-6 py-4 font-bold border-b border-line w-1/2">Pesan & Doa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {guests.map((g) => (
                        <tr key={g.id} className="hover:bg-ivory transition-colors">
                          <td className="px-6 py-4 font-semibold text-ink text-sm">{g.name}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${g.status === 'hadir' ? 'bg-green-500/10 text-green-800 border border-green-500/20' : 'bg-red-500/10 text-red-700 border border-red-500/20'}`}>
                              {g.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-ink/80 leading-relaxed italic">
                            &ldquo;{g.message}&rdquo;
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-12 text-center text-stone">
                    <Users className="w-12 h-12 mx-auto opacity-20 mb-4" />
                    <p>Belum ada tamu yang mengisi RSVP.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <form onSubmit={handleSaveData} className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-2xl flex items-start space-x-3 text-blue-700">
            <svg className="w-5 h-5 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm">
              <strong className="block mb-1">Periksa & Revisi Data Undangan</strong>
              Formulir ini berisi data yang Anda kirimkan saat pertama kali memesan. Jika ada kesalahan input (typo), perubahan jadwal, atau ingin mengganti foto, silakan ubah pada form di bawah ini. <b>Setiap perubahan yang Anda simpan di sini akan otomatis mengubah tampilan Undangan Digital Anda secara langsung!</b>
            </div>
          </div>
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-line shadow-sm space-y-8">

            {/* Section 1: Mempelai */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 border-b border-line pb-3 mb-4">
                <Heart className="w-5 h-5 text-brass-deep" />
                <h2 className="font-bold text-xl text-ink">Data Mempelai</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Nama Lengkap Mempelai Pria</label>
                  <input aria-label="Nama Lengkap Mempelai Pria" type="text" name="groom" value={formData.groom || ''} onChange={handleFormChange} required className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Nama Lengkap Mempelai Wanita</label>
                  <input aria-label="Nama Lengkap Mempelai Wanita" type="text" name="bride" value={formData.bride || ''} onChange={handleFormChange} required className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Nama Orang Tua (Pria)</label>
                  <input aria-label="Nama Orang Tua (Pria)" type="text" name="parentsGroom" value={formData.parentsGroom || ''} onChange={handleFormChange} placeholder="Putra dari Bpk... & Ibu..." required className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Nama Orang Tua (Wanita)</label>
                  <input aria-label="Nama Orang Tua (Wanita)" type="text" name="parentsBride" value={formData.parentsBride || ''} onChange={handleFormChange} placeholder="Putri dari Bpk... & Ibu..." required className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Foto Mempelai Pria (Opsional)</label>
                  {uploadingIndex === "photoGroom" ? (
                    <div className="flex items-center px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-sm text-stone">
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin text-brass-deep" /> Mengunggah foto...
                    </div>
                  ) : formData.photoGroom ? (
                    <div className="flex items-center gap-3 rounded-xl border border-line bg-ivory/70 p-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={formData.photoGroom} alt="Foto mempelai pria" className="h-12 w-12 rounded-lg object-cover border border-line bg-white" />
                      <span className="flex-1 truncate text-xs font-medium text-green-800">Foto terpasang</span>
                      <button type="button" onClick={() => setFormData((prev) => ({ ...prev, photoGroom: "" }))} className="rounded-lg border border-line bg-white px-2.5 py-1 text-xs text-red-700 hover:bg-red-50">
                        Ganti
                      </button>
                    </div>
                  ) : (
                    <input
                      aria-label="Unggah Foto Mempelai Pria"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleCouplePhotoUpload("photoGroom", e.target.files?.[0])}
                      className="block w-full text-sm text-stone file:mr-3 file:rounded-full file:border-0 file:bg-brass/10 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-brass-deep hover:file:bg-brass/20 cursor-pointer"
                    />
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Foto Mempelai Wanita (Opsional)</label>
                  {uploadingIndex === "photoBride" ? (
                    <div className="flex items-center px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-sm text-stone">
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin text-brass-deep" /> Mengunggah foto...
                    </div>
                  ) : formData.photoBride ? (
                    <div className="flex items-center gap-3 rounded-xl border border-line bg-ivory/70 p-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={formData.photoBride} alt="Foto mempelai wanita" className="h-12 w-12 rounded-lg object-cover border border-line bg-white" />
                      <span className="flex-1 truncate text-xs font-medium text-green-800">Foto terpasang</span>
                      <button type="button" onClick={() => setFormData((prev) => ({ ...prev, photoBride: "" }))} className="rounded-lg border border-line bg-white px-2.5 py-1 text-xs text-red-700 hover:bg-red-50">
                        Ganti
                      </button>
                    </div>
                  ) : (
                    <input
                      aria-label="Unggah Foto Mempelai Wanita"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleCouplePhotoUpload("photoBride", e.target.files?.[0])}
                      className="block w-full text-sm text-stone file:mr-3 file:rounded-full file:border-0 file:bg-brass/10 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-brass-deep hover:file:bg-brass/20 cursor-pointer"
                    />
                  )}
                </div>
              </div>
              <div className="pt-2 space-y-2">
                <label className="block text-xs font-bold text-stone">Gaya Bingkai Foto Mempelai ({pkg.frameLabel})</label>
                <FramePicker
                  value={resolvePortraitFrameId(formData.portraitFrame, pkg.id)}
                  onChange={(id) => setFormData((prev) => ({ ...prev, portraitFrame: id }))}
                  packageId={pkg.id}
                  themeFrame={themeDesign.frame}
                />
              </div>
            </div>

            {/* Section 2: Jadwal Acara */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 border-b border-line pb-3 mb-4">
                <Calendar className="w-5 h-5 text-brass-deep" />
                <h2 className="font-bold text-xl text-ink">Waktu Pelaksanaan</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-ivory/50 p-4 rounded-2xl border border-line">
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Tanggal Akad</label>
                  <input aria-label="Tanggal Akad" type="date" name="akadDate" value={formData.akadDate || ''} onChange={handleFormChange} className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Jam Akad</label>
                  <input aria-label="Jam Akad" type="text" name="akadTime" value={formData.akadTime || ''} onChange={handleFormChange} placeholder="08:00 - Selesai" className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-ivory/50 p-4 rounded-2xl border border-line mt-4">
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Tanggal Resepsi</label>
                  <input aria-label="Tanggal Resepsi" type="date" name="resepsiDate" value={formData.resepsiDate || ''} onChange={handleFormChange} className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Jam Resepsi</label>
                  <input aria-label="Jam Resepsi" type="text" name="resepsiTime" value={formData.resepsiTime || ''} onChange={handleFormChange} placeholder="11:00 - 14:00 WIB" className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
              </div>
            </div>

            {/* Section 3: Lokasi */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 border-b border-line pb-3 mb-4">
                <MapPin className="w-5 h-5 text-brass-deep" />
                <h2 className="font-bold text-xl text-ink">Lokasi Acara (Venue)</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Nama Gedung / Venue</label>
                  <input aria-label="Nama Gedung / Venue" type="text" name="resepsiVenue" value={formData.resepsiVenue || ''} onChange={handleFormChange} placeholder="Contoh: Hotel Grand Sahid Jaya" className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Link Google Maps (URL Map)</label>
                  <input aria-label="Link Google Maps (URL Map)" type="text" name="mapUrl" value={formData.mapUrl || ''} onChange={handleFormChange} placeholder="https://goo.gl/maps/..." className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-stone mb-1.5">Alamat Lengkap</label>
                  <textarea aria-label="Alamat Lengkap" name="resepsiAddress" value={formData.resepsiAddress || ''} onChange={handleFormChange} rows="2" className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass resize-none" />
                </div>
              </div>
            </div>

            {/* Section 4: Galeri */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3 mb-4">
                <div className="flex items-center space-x-2">
                  <svg className="w-5 h-5 text-brass-deep" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <h2 className="font-bold text-xl text-ink">Galeri Foto Pre-Wedding</h2>
                </div>
                <button
                  type="button"
                  onClick={addGalleryItem}
                  disabled={(formData.galleryItems || []).length >= pkg.limits.photos}
                  className="text-xs flex items-center space-x-1 text-brass-deep hover:text-ink bg-brass/10 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Foto</span>
                </button>
              </div>
              <p className="text-xs text-stone -mt-2">
                {(formData.galleryItems || []).filter((x) => x.src).length} dari {pkg.limits.photos} foto (paket {pkg.name}).
              </p>
              <div className="space-y-3">
                {(!formData.galleryItems || formData.galleryItems.length === 0) ? (
                  <p className="text-sm text-stone italic">Belum ada foto yang ditambahkan.</p>
                ) : (
                  formData.galleryItems.map((item, idx) => (
                    <div key={idx} className="flex space-x-3 items-center bg-ivory/70 p-3 rounded-xl border border-line">
                      {uploadingIndex === idx ? (
                        <div className="flex-1 flex items-center px-4 py-2 text-sm text-stone">
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin text-brass-deep" />
                          Sedang Mengunggah...
                        </div>
                      ) : item.src ? (
                        <div className="flex-1 flex items-center space-x-3">
                          <div className="w-12 h-12 rounded border border-line overflow-hidden bg-white shrink-0 flex-none">
                            {/* Pratinjau foto unggahan pasangan (URL storage bebas domain, jadi bukan next/image). */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={item.src} alt="" className="w-full h-full object-cover" onError={(e) => e.target.style.display='none'} />
                          </div>
                          <p className="text-xs text-green-800 font-medium truncate flex-1">
                            ✓ Foto berhasil diunggah
                          </p>
                        </div>
                      ) : (
                        <div className="flex-1">
                          <input 
                            type="file" 
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => handleFileUpload(idx, e.target.files[0])} 
                            className="block w-full text-sm text-stone
                              file:mr-4 file:py-2 file:px-4
                              file:rounded-full file:border-0
                              file:text-xs file:font-semibold
                              file:bg-brass/10 file:text-brass-deep
                              hover:file:bg-brass/20 file:transition-colors
                              cursor-pointer"
                          />
                        </div>
                      )}
                      
                      <button type="button" onClick={() => removeGalleryItem(idx)} disabled={uploadingIndex === idx} className="p-2 bg-red-500/10 text-red-700 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Section 5: Hadiah / Angpao */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 border-b border-line pb-3 mb-4">
                <svg className="w-5 h-5 text-brass-deep" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                <h2 className="font-bold text-xl text-ink">Buku Tamu / Hadiah Digital</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Nama Bank / E-Wallet</label>
                  <input aria-label="Nama Bank / E-Wallet" type="text" name="bank" value={formData.bank || ''} onChange={handleFormChange} placeholder="Contoh: BCA / Gopay" className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">No. Rekening / No. HP</label>
                  <input aria-label="No. Rekening / No. HP" type="text" name="account" value={formData.account || ''} onChange={handleFormChange} className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Atas Nama</label>
                  <input aria-label="Atas Nama" type="text" name="accountName" value={formData.accountName || ''} onChange={handleFormChange} className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
              </div>
              {formData.extraAccounts.slice(0, pkg.limits.accounts - 1).map((acc, i) => (
                <div key={i} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[["bank", `Bank / e-wallet ${i + 2}`], ["account", "No. rekening / HP"], ["name", "Atas nama"]].map(([field, label]) => (
                    <div key={field}>
                      <label className="block text-xs font-bold text-stone mb-1.5">{label}</label>
                      <input type="text" aria-label={field === "bank" ? label : `${label} (rekening ${i + 2})`} value={acc[field]} onChange={(e) => setExtraAccount(i, field, e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                    </div>
                  ))}
                </div>
              ))}
              {pkg.features.qris && (
                <div className="flex items-center gap-4 rounded-xl border border-line bg-ivory/70 p-3">
                  {formData.qris ? (
                    // eslint-disable-next-line @next/next/no-img-element -- QRIS yang diunggah pasangan (URL storage, bukan next/image)
                    <img src={formData.qris} alt="QRIS" className="h-20 w-20 rounded bg-white object-contain p-1" />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded border border-dashed border-line text-[11px] text-ink">QRIS</div>
                  )}
                  <div className="flex-1 space-y-2">
                    <p className="text-xs font-bold text-stone">Gambar QRIS (opsional)</p>
                    {uploadingIndex === "qris" ? (
                      <p className="text-xs text-stone">Sedang mengunggah…</p>
                    ) : (
                      <input type="file" aria-label="Unggah gambar QRIS" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleQrisUpload(e.target.files[0])} className="block w-full text-xs text-stone file:mr-3 file:rounded-full file:border-0 file:bg-brass/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brass-deep" />
                    )}
                    {formData.qris && (
                      <button type="button" onClick={() => setFormData((p) => ({ ...p, qris: "" }))} className="text-xs text-red-700 underline">Hapus QRIS</button>
                    )}
                  </div>
                </div>
              )}
              {pkg.features.giftAddress && (
                <div>
                  <label className="block text-xs font-bold text-stone mb-1.5">Alamat Kirim Kado</label>
                  <input aria-label="Alamat Kirim Kado" type="text" name="giftAddress" value={formData.giftAddress || ''} onChange={handleFormChange} placeholder="Alamat lengkap untuk kado fisik" className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                </div>
              )}
            </div>

            {pkg.features.story && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-line pb-3 mb-4">
                  <div className="flex items-center space-x-2">
                    <Heart className="w-5 h-5 text-brass-deep" />
                    <h2 className="font-bold text-xl text-ink">Kisah Cinta</h2>
                  </div>
                  <button
                    type="button"
                    disabled={formData.story.length >= pkg.limits.storyItems}
                    onClick={() => setFormData((p) => ({ ...p, story: [...p.story, { date: "", title: "", text: "" }] }))}
                    className="text-xs flex items-center space-x-1 text-brass-deep hover:text-ink bg-brass/10 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Momen</span>
                  </button>
                </div>
                <p className="text-xs text-stone -mt-2">Hingga {pkg.limits.storyItems} momen, ditampilkan sebagai linimasa.</p>
                {formData.story.map((item, i) => (
                  <div key={i} className="grid grid-cols-1 md:grid-cols-[120px_1fr_auto] gap-3 rounded-xl border border-line bg-ivory/70 p-3">
                    <input aria-label={`Waktu momen ${i + 1}`} value={item.date} onChange={(e) => setStory(i, "date", e.target.value)} placeholder="2019" className="px-3 py-2 rounded-lg border border-line bg-ivory/70 text-ink text-sm" />
                    <input aria-label={`Judul momen ${i + 1}`} value={item.title} onChange={(e) => setStory(i, "title", e.target.value)} placeholder="Pertama bertemu" className="px-3 py-2 rounded-lg border border-line bg-ivory/70 text-ink text-sm" />
                    <button type="button" onClick={() => setFormData((p) => ({ ...p, story: p.story.filter((_, j) => j !== i) }))} className="p-2 bg-red-500/10 text-red-700 hover:bg-red-500/20 rounded-lg" aria-label={`Hapus momen ${i + 1}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <textarea aria-label={`Cerita momen ${i + 1}`} value={item.text} onChange={(e) => setStory(i, "text", e.target.value)} rows={2} placeholder="Cerita singkat" className="md:col-span-3 px-3 py-2 rounded-lg border border-line bg-ivory/70 text-ink text-sm" />
                  </div>
                ))}
              </div>
            )}

            {(pkg.features.video || pkg.features.livestream) && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 border-b border-line pb-3 mb-4">
                  <LinkIcon className="w-5 h-5 text-brass-deep" />
                  <h2 className="font-bold text-xl text-ink">Video & Siaran Langsung</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {pkg.features.video && (
                    <div>
                      <label className="block text-xs font-bold text-stone mb-1.5">Video Prewedding (YouTube)</label>
                      <input aria-label="Video Prewedding (YouTube)" type="url" name="videoUrl" value={formData.videoUrl || ''} onChange={handleFormChange} placeholder="https://youtu.be/…" className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                    </div>
                  )}
                  {pkg.features.livestream && (
                    <div>
                      <label className="block text-xs font-bold text-stone mb-1.5">Tautan Siaran Langsung (opsional)</label>
                      <input aria-label="Tautan Siaran Langsung (opsional)" type="url" name="livestreamUrl" value={formData.livestreamUrl || ''} onChange={handleFormChange} placeholder="YouTube Live atau Zoom" className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Section 6: Musik Latar */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 border-b border-line pb-3 mb-4">
                <Music className="w-5 h-5 text-brass-deep" />
                <h2 className="font-bold text-xl text-ink">Musik Latar</h2>
              </div>
              {formData.bgmUrl ? (
                <div className="flex items-start gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm">
                  <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                  <div>
                    <p className="font-semibold text-ink">Lagu terpasang: {formData.bgmTitle || "Lagu pilihan"}</p>
                    <p className="mt-0.5 text-xs text-stone">Dipasang oleh tim JD. Untuk mengganti lagu, ubah pilihan di bawah lalu kabari admin lewat WhatsApp.</p>
                    <audio controls preload="none" src={formData.bgmUrl} className="mt-3 h-9 w-full max-w-sm" />
                  </div>
                </div>
              ) : (
                <p className="text-xs text-stone">Tim JD memasang berkas lagunya untuk Anda setelah pilihan disimpan.</p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {pkg.features.musicRequest ? (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-stone mb-1.5">Judul Lagu</label>
                      <input aria-label="Judul Lagu" type="text" name="bgmTitle" value={formData.bgmTitle || ''} onChange={handleFormChange} placeholder="Artis - Judul" className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-stone mb-1.5">Link referensi lagu (YouTube, Spotify, dll.)</label>
                      <input aria-label="Link referensi lagu (YouTube, Spotify, dll.)" type="text" name="bgmRef" value={formData.bgmRef || ''} onChange={handleFormChange} placeholder="https://..." className="w-full px-4 py-2.5 rounded-xl border border-line bg-ivory/70 text-ink text-sm focus:outline-none focus:border-brass" />
                    </div>
                  </>
                ) : (
                  <div className="md:col-span-3">
                    <label className="block text-xs font-bold text-stone mb-1.5">Pilih Lagu</label>
                    <select aria-label="Pilih Lagu" name="bgmTitle" value={formData.bgmTitle || ''} onChange={handleFormChange} className="w-full px-4 py-2.5 rounded-xl border border-line bg-white text-ink text-sm">
                      <option value="">Pilihkan oleh tim</option>
                      {SONG_LIST.map((song) => <option key={song} value={song}>{song}</option>)}
                    </select>
                    <p className="mt-1.5 text-xs text-stone">Paket Premium memilih dari daftar; tim kami yang memasang lagunya.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Submit */}
            <div className="pt-8 border-t border-line flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center space-x-2 px-8 py-3 rounded-xl font-bold bg-brass hover:bg-[#c9a35b] text-navy transition-all shadow-lg disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                <span>{isSaving ? "Menyimpan..." : "Simpan Perubahan Data"}</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
