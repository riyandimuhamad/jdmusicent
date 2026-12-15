"use client";

import React, { useState, useEffect } from "react";
import { Settings, Save, AlertTriangle, Music, Globe, CheckCircle } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "@/components/ui/feedback";
import { formatIDR, cn } from "@/lib/utils";
import { useAuth } from "@/components/admin/AuthContext";
import { useRouter } from "next/navigation";
import { INVITATION_PACKAGES } from "@/data/invitation-packages";
import LIVE_PACKAGES from "@/data/live-music-packages.json";
import NotifyCard from "@/components/admin/NotifyCard";
import PaymentSettingsCard from "@/components/admin/PaymentSettingsCard";
import BundlingSettingsCard from "@/components/admin/BundlingSettingsCard";

/** Always the three invitation packages, filled with the defaults when nothing is saved yet. Old keys (per theme) are dropped. */
function withPackagePrices(data) {
  const saved = data?.invitations || {};
  const invitations = Object.fromEntries(
    INVITATION_PACKAGES.map((p) => {
      const c = saved[p.id];
      return [p.id, c && Number(c.basePrice) ? { basePrice: Number(c.basePrice), discount: Number(c.discount || 0) } : { basePrice: p.listPrice, discount: p.listPrice - p.price }];
    })
  );
  // Live music: every band package, with its catalogue price when nothing is saved yet.
  const savedLive = data?.liveMusic || {};
  const liveMusic = Object.fromEntries(
    LIVE_PACKAGES.map((p) => {
      const c = savedLive[p.id];
      const base = Number(p.originalPrice || p.price);
      return [p.id, c && Number(c.basePrice) ? { basePrice: Number(c.basePrice), discount: Number(c.discount || 0) } : { basePrice: base, discount: Math.max(0, base - Number(p.price)) }];
    })
  );
  return { ...data, invitations, liveMusic };
}

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [messageLiveMusic, setMessageLiveMusic] = useState("");
  const [messageInvitations, setMessageInvitations] = useState("");
  const [isEditingLiveMusic, setIsEditingLiveMusic] = useState(false);
  const [isEditingInvitations, setIsEditingInvitations] = useState(false);


  useEffect(() => {
    if (user && user.role !== 'superadmin') {
      router.push('/admin');
      return;
    }
    api.admin.getSettings().then(
      // Deep clone to avoid direct mutation
      (data) => {
        setSettings(withPackagePrices(JSON.parse(JSON.stringify(data))));
        setLoading(false);
      },
      (e) => {
        toast.error(e.message);
        setLoading(false);
      }
    );
  }, [user, router]);


  const handleLiveMusicChange = (key, field, value) => {
    const numValue = parseInt(value) || 0;
    setSettings(prev => ({
      ...prev,
      liveMusic: {
        ...prev.liveMusic,
        [key]: {
          ...prev.liveMusic[key],
          [field]: numValue
        }
      }
    }));
  };

  const handleInvitationChange = (key, field, value) => {
    const numValue = parseInt(value) || 0;
    setSettings(prev => ({
      ...prev,
      invitations: {
        ...prev.invitations,
        [key]: {
          ...prev.invitations[key],
          [field]: numValue
        }
      }
    }));
  };

  const saveSettings = async (section) => {
    setSaving(true);
    if (section === 'liveMusic') setMessageLiveMusic("");
    if (section === 'invitations') setMessageInvitations("");
    
    // Ensure discounts aren't larger than base prices
    const clamp = (group = {}) =>
      Object.fromEntries(
        Object.entries(group).map(([key, p]) => [key, { ...p, discount: Math.min(p.discount || 0, p.basePrice || 0) }])
      );
    const next = { ...settings, liveMusic: clamp(settings.liveMusic), invitations: clamp(settings.invitations) };
    setSettings(next);

    try {
      await api.admin.updateSettings({ liveMusic: next.liveMusic, invitations: next.invitations });
    } catch (e) {
      setSaving(false);
      toast.error(e.message);
      return;
    }

    setSaving(false);
    
    if (section === 'liveMusic') {
      setIsEditingLiveMusic(false);
      setMessageLiveMusic("Tersimpan!");
      setTimeout(() => setMessageLiveMusic(""), 3000);
    } else if (section === 'invitations') {
      setIsEditingInvitations(false);
      setMessageInvitations("Tersimpan!");
      setTimeout(() => setMessageInvitations(""), 3000);
    }
  };

  if (loading || !settings) {
    return <div className="p-12 text-center text-stone animate-pulse">Memuat pengaturan...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 w-full max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-medium text-ink tracking-tight">Pengaturan</h1>
        <p className="text-stone mt-1 text-sm">Notifikasi admin, pembayaran &amp; DP, aturan paket bundling, serta harga paket live music dan undangan digital.</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <NotifyCard />
        <PaymentSettingsCard />
        <BundlingSettingsCard />

        {/* Live Music Settings */}
        <div className="bg-white rounded-3xl border border-line shadow-sm overflow-hidden">
          <div className="p-6 border-b border-line bg-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-700 flex items-center justify-center">
                <Music className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-ink">Paket Live Music</h3>
                <p className="text-xs text-stone">Atur harga untuk layanan panggung</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {messageLiveMusic && (
                <div className="text-green-800 font-medium text-xs flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{messageLiveMusic}</span>
                </div>
              )}
              {!isEditingLiveMusic ? (
                <button 
                  onClick={() => setIsEditingLiveMusic(true)}
                  className="flex items-center space-x-2 px-4 py-2 text-sm rounded-lg bg-sand/50 text-ink font-semibold hover:bg-sand/60 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  <span>Ubah Harga</span>
                </button>
              ) : (
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => setIsEditingLiveMusic(false)}
                    disabled={saving}
                    className="px-4 py-2 text-sm rounded-lg bg-red-500/10 text-red-700 font-semibold hover:bg-red-500/20 transition-colors disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={() => saveSettings('liveMusic')}
                    disabled={saving}
                    className="flex items-center space-x-2 px-4 py-2 text-sm rounded-lg bg-brass text-navy font-bold hover:bg-[#c9a35b] transition-colors disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan</span>
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(settings.liveMusic).map(([key, data]) => (
              <div key={key} className="space-y-4 p-5 rounded-2xl bg-white border border-line">
                <h4 className="font-bold text-sm text-brass-deep">{LIVE_PACKAGES.find((p) => p.id === key)?.name.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()) || key}</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-stone mb-1">Harga Asli (Rp)</label>
                    <input aria-label={`Harga Asli (Rp) – ${LIVE_PACKAGES.find((p) => p.id === key)?.name || key}`} 
                      type="number" 
                      value={data.basePrice}
                      onChange={(e) => handleLiveMusicChange(key, 'basePrice', e.target.value)}
                      disabled={!isEditingLiveMusic}
                      className={cn(
                        "w-full px-3 py-2 rounded-lg border text-sm focus:outline-none transition-colors",
                        isEditingLiveMusic 
                          ? "bg-white border-line text-ink focus:border-brass" 
                          : "bg-transparent border-transparent text-ink opacity-80 cursor-not-allowed px-0"
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-stone mb-1">Diskon (%)</label>
                      <div className="relative">
                        <input aria-label={`Diskon (%) – ${LIVE_PACKAGES.find((p) => p.id === key)?.name || key}`} 
                          type="number" 
                          value={data.basePrice > 0 ? Math.round((data.discount / data.basePrice) * 100) : 0}
                          onChange={(e) => {
                            const percent = parseInt(e.target.value) || 0;
                            const rpDiscount = Math.round((data.basePrice * percent) / 100);
                            handleLiveMusicChange(key, 'discount', rpDiscount);
                          }}
                          disabled={!isEditingLiveMusic}
                          className={cn(
                            "w-full px-3 py-2 rounded-lg border text-sm focus:outline-none transition-colors",
                            isEditingLiveMusic 
                              ? "bg-white border-line text-ink focus:border-brass" 
                              : "bg-transparent border-transparent text-ink opacity-80 cursor-not-allowed px-0"
                          )}
                        />
                        {isEditingLiveMusic && <span className="absolute right-3 top-2 text-sm text-stone pointer-events-none">%</span>}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-stone mb-1">Diskon (Rp)</label>
                      <input aria-label={`Diskon (Rp) – ${LIVE_PACKAGES.find((p) => p.id === key)?.name || key}`} 
                        type="number" 
                        value={data.discount}
                        onChange={(e) => handleLiveMusicChange(key, 'discount', e.target.value)}
                        disabled={!isEditingLiveMusic}
                        className={cn(
                          "w-full px-3 py-2 rounded-lg border text-sm focus:outline-none transition-colors",
                          isEditingLiveMusic 
                            ? "bg-white border-line text-ink focus:border-brass" 
                            : "bg-transparent border-transparent text-ink opacity-80 cursor-not-allowed px-0"
                        )}
                      />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-line">
                    <div className="flex justify-between text-xs">
                      <span className="text-stone">Harga Akhir:</span>
                      <span className="font-bold text-ink">{formatIDR(data.basePrice - data.discount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invitations Settings */}
        <div className="bg-white rounded-3xl border border-line shadow-sm overflow-hidden">
          <div className="p-6 border-b border-line bg-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-700 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-ink">Paket Undangan Digital</h3>
                <p className="text-xs text-stone">Harga Premium, Eksklusif, dan Luxury. Berlaku untuk semua tema.</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {messageInvitations && (
                <div className="text-green-800 font-medium text-xs flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{messageInvitations}</span>
                </div>
              )}
              {!isEditingInvitations ? (
                <button 
                  onClick={() => setIsEditingInvitations(true)}
                  className="flex items-center space-x-2 px-4 py-2 text-sm rounded-lg bg-sand/50 text-ink font-semibold hover:bg-sand/60 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  <span>Ubah Harga</span>
                </button>
              ) : (
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => setIsEditingInvitations(false)}
                    disabled={saving}
                    className="px-4 py-2 text-sm rounded-lg bg-red-500/10 text-red-700 font-semibold hover:bg-red-500/20 transition-colors disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={() => saveSettings('invitations')}
                    disabled={saving}
                    className="flex items-center space-x-2 px-4 py-2 text-sm rounded-lg bg-brass text-navy font-bold hover:bg-[#c9a35b] transition-colors disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan</span>
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(settings.invitations).map(([key, data]) => (
              <div key={key} className="space-y-4 p-5 rounded-2xl bg-white border border-line">
                <h4 className="font-bold text-sm text-brass-deep truncate" title={key}>Paket {INVITATION_PACKAGES.find((p) => p.id === key)?.name || key}</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-stone mb-1">Harga Asli (Rp)</label>
                    <input aria-label={`Harga Asli (Rp) – Paket ${INVITATION_PACKAGES.find((p) => p.id === key)?.name || key}`} 
                      type="number" 
                      value={data.basePrice}
                      onChange={(e) => handleInvitationChange(key, 'basePrice', e.target.value)}
                      disabled={!isEditingInvitations}
                      className={cn(
                        "w-full px-3 py-2 rounded-lg border text-sm focus:outline-none transition-colors",
                        isEditingInvitations 
                          ? "bg-white border-line text-ink focus:border-brass" 
                          : "bg-transparent border-transparent text-ink opacity-80 cursor-not-allowed px-0"
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-stone mb-1">Diskon (%)</label>
                      <div className="relative">
                        <input aria-label={`Diskon (%) – Paket ${INVITATION_PACKAGES.find((p) => p.id === key)?.name || key}`} 
                          type="number" 
                          value={data.basePrice > 0 ? Math.round((data.discount / data.basePrice) * 100) : 0}
                          onChange={(e) => {
                            const percent = parseInt(e.target.value) || 0;
                            const rpDiscount = Math.round((data.basePrice * percent) / 100);
                            handleInvitationChange(key, 'discount', rpDiscount);
                          }}
                          disabled={!isEditingInvitations}
                          className={cn(
                            "w-full px-3 py-2 rounded-lg border text-sm focus:outline-none transition-colors",
                            isEditingInvitations 
                              ? "bg-white border-line text-ink focus:border-brass" 
                              : "bg-transparent border-transparent text-ink opacity-80 cursor-not-allowed px-0"
                          )}
                        />
                        {isEditingInvitations && <span className="absolute right-3 top-2 text-sm text-stone pointer-events-none">%</span>}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-stone mb-1">Diskon (Rp)</label>
                      <input aria-label={`Diskon (Rp) – Paket ${INVITATION_PACKAGES.find((p) => p.id === key)?.name || key}`} 
                        type="number" 
                        value={data.discount}
                        onChange={(e) => handleInvitationChange(key, 'discount', e.target.value)}
                        disabled={!isEditingInvitations}
                        className={cn(
                          "w-full px-3 py-2 rounded-lg border text-sm focus:outline-none transition-colors",
                          isEditingInvitations 
                            ? "bg-white border-line text-ink focus:border-brass" 
                            : "bg-transparent border-transparent text-ink opacity-80 cursor-not-allowed px-0"
                        )}
                      />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-line">
                    <div className="flex justify-between text-xs">
                      <span className="text-stone">Harga Akhir:</span>
                      <span className="font-bold text-ink">{formatIDR(data.basePrice - data.discount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
