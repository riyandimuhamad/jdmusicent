"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useAuth } from "@/components/admin/AuthContext";
import { normalizeSiteContent } from "@/data/site-content";
import { api } from "@/lib/api";
import { toast } from "@/components/ui/feedback";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "profil", label: "Profil, Angka & Kontak" },
  { id: "tim", label: "Tim Musisi" },
  { id: "portofolio", label: "Portofolio Acara" },
  { id: "testimoni", label: "Testimoni Klien" },
];

const inputCls =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brass focus:ring-2 focus:ring-brass/20";

export default function AdminSiteContentPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState("profil");
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user && user.role !== "superadmin") {
      router.push("/admin");
      return;
    }
    api.admin.getSettings().then(
      (s) => {
        setContent(normalizeSiteContent(s.content));
        setLoading(false);
      },
      (e) => {
        toast.error(e.message);
        setLoading(false);
      }
    );
  }, [user, router]);

  const saveSection = async (patch, successMsg) => {
    setSaving(true);
    try {
      const next = normalizeSiteContent({ ...content, ...patch });
      await api.admin.updateSettings({ content: next });
      setContent(next);
      toast.success(successMsg || "Konten situs disimpan dan langsung tayang.");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !content) {
    return <div className="p-12 text-center text-stone animate-pulse">Memuat konten situs…</div>;
  }

  const updateAbout = (k, v) => setContent((c) => ({ ...c, about: { ...c.about, [k]: v } }));
  const updateContact = (k, v) => setContent((c) => ({ ...c, contact: { ...c.contact, [k]: v } }));
  const updateFact = (idx, k, v) =>
    setContent((c) => ({
      ...c,
      facts: {
        ...c.facts,
        items: c.facts.items.map((item, i) => (i === idx ? { ...item, [k]: v } : item)),
      },
    }));

  const updateMember = (idx, k, v) =>
    setContent((c) => ({
      ...c,
      team: {
        ...c.team,
        members: c.team.members.map((m, i) => (i === idx ? { ...m, [k]: v } : m)),
      },
    }));

  const moveMember = (idx, dir) =>
    setContent((c) => {
      const list = [...c.team.members];
      const target = idx + dir;
      if (target < 0 || target >= list.length) return c;
      [list[idx], list[target]] = [list[target], list[idx]];
      return { ...c, team: { ...c.team, members: list } };
    });

  const addMember = () =>
    setContent((c) => ({
      ...c,
      team: {
        ...c.team,
        members: [...c.team.members, { name: "", role: "", body: "" }],
      },
    }));

  const removeMember = (idx) =>
    setContent((c) => ({
      ...c,
      team: {
        ...c.team,
        members: c.team.members.filter((_, i) => i !== idx),
      },
    }));

  const updatePortfolio = (idx, k, v) =>
    setContent((c) => ({
      ...c,
      portfolio: {
        ...c.portfolio,
        items: c.portfolio.items.map((p, i) => (i === idx ? { ...p, [k]: v } : p)),
      },
    }));

  const addPortfolio = () =>
    setContent((c) => ({
      ...c,
      portfolio: {
        ...c.portfolio,
        items: [...c.portfolio.items, { type: "Pernikahan", place: "", setup: "" }],
      },
    }));

  const removePortfolio = (idx) =>
    setContent((c) => ({
      ...c,
      portfolio: {
        ...c.portfolio,
        items: c.portfolio.items.filter((_, i) => i !== idx),
      },
    }));

  const updateFeatured = (k, v) =>
    setContent((c) => ({
      ...c,
      testimonials: {
        ...c.testimonials,
        featured: { ...c.testimonials.featured, [k]: v },
      },
    }));

  const updateMoreTesti = (idx, k, v) =>
    setContent((c) => ({
      ...c,
      testimonials: {
        ...c.testimonials,
        more: c.testimonials.more.map((t, i) => (i === idx ? { ...t, [k]: v } : t)),
      },
    }));

  const addMoreTesti = () =>
    setContent((c) => ({
      ...c,
      testimonials: {
        ...c.testimonials,
        more: [...c.testimonials.more, { quote: "", name: "", meta: "" }],
      },
    }));

  const removeMoreTesti = (idx) =>
    setContent((c) => ({
      ...c,
      testimonials: {
        ...c.testimonials,
        more: c.testimonials.more.filter((_, i) => i !== idx),
      },
    }));

  return (
    <div className="w-full max-w-5xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-ink">Konten Situs Publik</h1>
          <p className="mt-1 text-sm text-stone">
            Ubah angka profil, personel band, portofolio acara, testimoni klien, dan kontak resmi yang tampil di
            beranda serta footer.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:border-ink/30"
          >
            Harga, DP &amp; Bundling
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-xs font-medium text-ink hover:border-ink/30"
          >
            Lihat Beranda <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-line bg-white p-1.5" role="tablist" aria-label="Bagian konten situs">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                "rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-navy text-white" : "text-stone hover:bg-ivory hover:text-ink"
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "profil" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSection(
              {
                about: { ...content.about, sample: false },
                facts: { ...content.facts, sample: false },
                contact: content.contact,
              },
              "Profil, angka, dan kontak disimpan."
            );
          }}
          className="space-y-8 rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-serif text-xl font-medium text-ink">Tentang JD Music</h2>
                <p className="text-xs text-stone">Ditampilkan pada seksi Tentang Kami di halaman depan.</p>
              </div>
              {content.about.sample && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
                  Masih memakai data contoh
                </span>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[13px] font-medium text-ink">
                Tahun berdiri
                <input
                  type="number"
                  min={1950}
                  max={2100}
                  required
                  className={`${inputCls} mt-1.5`}
                  value={content.about.founded}
                  onChange={(e) => updateAbout("founded", e.target.value)}
                />
              </label>
              <label className="text-[13px] font-medium text-ink">
                Kota basis utama
                <input
                  required
                  maxLength={60}
                  className={`${inputCls} mt-1.5`}
                  value={content.about.city}
                  onChange={(e) => updateAbout("city", e.target.value)}
                />
              </label>
            </div>
            <label className="block text-[13px] font-medium text-ink">
              Paragraf Tentang Kami
              <textarea
                rows={4}
                required
                maxLength={800}
                className={`${inputCls} mt-1.5 resize-none`}
                value={content.about.body}
                onChange={(e) => updateAbout("body", e.target.value)}
              />
            </label>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
              <div>
                <h2 className="font-serif text-xl font-medium text-ink">Tiga Angka Ringkasan di Hero</h2>
                <p className="text-xs text-stone">
                  Contoh: &ldquo;Sejak 2017&rdquo;, jumlah acara yang dimainkan, atau jumlah musisi per formasi.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={content.facts.visible}
                  onChange={(e) => setContent((c) => ({ ...c, facts: { ...c.facts, visible: e.target.checked } }))}
                  className="h-4 w-4 accent-[#8F6F2E]"
                />
                Tampilkan di Beranda
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {content.facts.items.map((item, idx) => (
                <div key={idx} className="space-y-3 rounded-2xl border border-line bg-ivory/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brass-deep">Kolom {idx + 1}</p>
                  <label className="block text-[12.5px] font-medium text-ink">
                    Angka / Nilai Utama
                    <input
                      maxLength={30}
                      required
                      className={`${inputCls} mt-1`}
                      placeholder="mis. 150+"
                      value={item.value}
                      onChange={(e) => updateFact(idx, "value", e.target.value)}
                    />
                  </label>
                  <label className="block text-[12.5px] font-medium text-ink">
                    Label Keterangan
                    <input
                      maxLength={60}
                      required
                      className={`${inputCls} mt-1`}
                      placeholder="mis. Acara dimainkan"
                      value={item.label}
                      onChange={(e) => updateFact(idx, "label", e.target.value)}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-b border-line pb-3">
              <h2 className="font-serif text-xl font-medium text-ink">Kontak Resmi &amp; Footer</h2>
              <p className="text-xs text-stone">
                Email dan nomor ini otomatis dipakai di Footer, halaman Kebijakan Privasi, dan data bisnis Google.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[13px] font-medium text-ink">
                Email resmi
                <input
                  type="email"
                  required
                  maxLength={120}
                  className={`${inputCls} mt-1.5`}
                  placeholder="halo@jdmusicent.com"
                  value={content.contact.email}
                  onChange={(e) => updateContact("email", e.target.value)}
                />
              </label>
              <label className="text-[13px] font-medium text-ink">
                Nomor WhatsApp (format 62...)
                <input
                  required
                  maxLength={20}
                  className={`${inputCls} mt-1.5`}
                  placeholder="6285147746761"
                  value={content.contact.whatsapp}
                  onChange={(e) => updateContact("whatsapp", e.target.value)}
                />
              </label>
              <label className="text-[13px] font-medium text-ink">
                Teks tampilan WhatsApp di Footer
                <input
                  required
                  maxLength={40}
                  className={`${inputCls} mt-1.5`}
                  placeholder="+62 851-4774-6761"
                  value={content.contact.whatsappLabel}
                  onChange={(e) => updateContact("whatsappLabel", e.target.value)}
                />
              </label>
              <label className="text-[13px] font-medium text-ink">
                Lokasi di Footer
                <input
                  required
                  maxLength={80}
                  className={`${inputCls} mt-1.5`}
                  placeholder="Bandung, Jawa Barat"
                  value={content.contact.cityRegion}
                  onChange={(e) => updateContact("cityRegion", e.target.value)}
                />
              </label>
              <label className="text-[13px] font-medium text-ink">
                Jam operasional
                <input
                  required
                  maxLength={80}
                  className={`${inputCls} mt-1.5`}
                  placeholder="Setiap hari, 09.00–21.00 WIB"
                  value={content.contact.hours}
                  onChange={(e) => updateContact("hours", e.target.value)}
                />
              </label>
              <label className="text-[13px] font-medium text-ink">
                Tautan Instagram (kosongkan bila tidak ditampilkan)
                <input
                  type="url"
                  maxLength={300}
                  className={`${inputCls} mt-1.5`}
                  placeholder="https://instagram.com/..."
                  value={content.contact.instagramUrl}
                  onChange={(e) => updateContact("instagramUrl", e.target.value)}
                />
              </label>
              <label className="text-[13px] font-medium text-ink sm:col-span-2">
                Tautan YouTube (kosongkan bila tidak ditampilkan)
                <input
                  type="url"
                  maxLength={300}
                  className={`${inputCls} mt-1.5`}
                  placeholder="https://youtube.com/@..."
                  value={content.contact.youtubeUrl}
                  onChange={(e) => updateContact("youtubeUrl", e.target.value)}
                />
              </label>
              <label className="text-[13px] font-medium text-ink sm:col-span-2">
                Deskripsi singkat di Footer
                <textarea
                  rows={2}
                  required
                  maxLength={260}
                  className={`${inputCls} mt-1.5 resize-none`}
                  value={content.contact.footerTagline}
                  onChange={(e) => updateContact("footerTagline", e.target.value)}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end border-t border-line pt-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Simpan Profil &amp; Kontak
            </button>
          </div>
        </form>
      )}

      {tab === "tim" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSection({ team: { ...content.team, sample: false } }, "Daftar tim musisi disimpan.");
          }}
          className="space-y-6 rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div>
              <h2 className="font-serif text-xl font-medium text-ink">Personel &amp; Tim Musisi</h2>
              <p className="text-xs text-stone">Isi nama personel asli JD Music atau matikan sakelar bila belum ingin ditampilkan.</p>
            </div>
            <div className="flex items-center gap-4">
              {content.team.sample && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
                  Data contoh
                </span>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={content.team.visible}
                  onChange={(e) => setContent((c) => ({ ...c, team: { ...c.team, visible: e.target.checked } }))}
                  className="h-4 w-4 accent-[#8F6F2E]"
                />
                Tampilkan seksi Tim di Beranda
              </label>
            </div>
          </div>

          <div className="space-y-4">
            {content.team.members.map((m, idx) => (
              <div key={idx} className="space-y-3 rounded-2xl border border-line bg-ivory/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brass-deep">
                    Personel #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveMember(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Geser naik personel ${idx + 1}`}
                      className="rounded-lg border border-line bg-white p-1.5 text-stone hover:text-ink disabled:opacity-35"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMember(idx, 1)}
                      disabled={idx === content.team.members.length - 1}
                      aria-label={`Geser turun personel ${idx + 1}`}
                      className="rounded-lg border border-line bg-white p-1.5 text-stone hover:text-ink disabled:opacity-35"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMember(idx)}
                      aria-label={`Hapus personel ${idx + 1}`}
                      className="rounded-lg border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-[12.5px] font-medium text-ink">
                    Nama lengkap / panggung
                    <input
                      required
                      maxLength={80}
                      className={`${inputCls} mt-1`}
                      placeholder="Nama musisi"
                      value={m.name}
                      onChange={(e) => updateMember(idx, "name", e.target.value)}
                    />
                  </label>
                  <label className="text-[12.5px] font-medium text-ink">
                    Peran / instrumen
                    <input
                      required
                      maxLength={80}
                      className={`${inputCls} mt-1`}
                      placeholder="mis. Vokalis utama / Keyboard & Music Director"
                      value={m.role}
                      onChange={(e) => updateMember(idx, "role", e.target.value)}
                    />
                  </label>
                </div>
                <label className="block text-[12.5px] font-medium text-ink">
                  Deskripsi singkat
                  <textarea
                    rows={2}
                    maxLength={360}
                    className={`${inputCls} mt-1 resize-none`}
                    placeholder="Karakter vokal, pengalaman panggung, atau spesialisasi genre"
                    value={m.body}
                    onChange={(e) => updateMember(idx, "body", e.target.value)}
                  />
                </label>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <button
              type="button"
              onClick={addMember}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory px-4 py-2 text-xs font-medium text-ink hover:border-ink/30"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Personel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Simpan Tim Musisi
            </button>
          </div>
        </form>
      )}

      {tab === "portofolio" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSection({ portfolio: { ...content.portfolio, sample: false } }, "Portofolio acara disimpan.");
          }}
          className="space-y-6 rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div>
              <h2 className="font-serif text-xl font-medium text-ink">Riwayat Portofolio Acara</h2>
              <p className="text-xs text-stone">Daftar panggung pilihan yang pernah diiringi JD Music.</p>
            </div>
            <div className="flex items-center gap-4">
              {content.portfolio.sample && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
                  Data contoh
                </span>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={content.portfolio.visible}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, portfolio: { ...c.portfolio, visible: e.target.checked } }))
                  }
                  className="h-4 w-4 accent-[#8F6F2E]"
                />
                Tampilkan seksi Portofolio di Beranda
              </label>
            </div>
          </div>

          <div className="space-y-3">
            {content.portfolio.items.map((item, idx) => (
              <div key={idx} className="grid gap-3 rounded-2xl border border-line bg-ivory/60 p-4 sm:grid-cols-[160px_1fr_1fr_auto] sm:items-end">
                <label className="text-[12.5px] font-medium text-ink">
                  Jenis acara
                  <input
                    required
                    maxLength={50}
                    className={`${inputCls} mt-1`}
                    placeholder="Pernikahan"
                    value={item.type}
                    onChange={(e) => updatePortfolio(idx, "type", e.target.value)}
                  />
                </label>
                <label className="text-[12.5px] font-medium text-ink">
                  Venue / Kota
                  <input
                    required
                    maxLength={120}
                    className={`${inputCls} mt-1`}
                    placeholder="mis. Trans Luxury Hotel, Bandung"
                    value={item.place}
                    onChange={(e) => updatePortfolio(idx, "place", e.target.value)}
                  />
                </label>
                <label className="text-[12.5px] font-medium text-ink">
                  Formasi &amp; Setup
                  <input
                    maxLength={140}
                    className={`${inputCls} mt-1`}
                    placeholder="mis. Full Band, 6 musisi"
                    value={item.setup}
                    onChange={(e) => updatePortfolio(idx, "setup", e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => removePortfolio(idx)}
                  aria-label={`Hapus portofolio ${idx + 1}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-white text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <button
              type="button"
              onClick={addPortfolio}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory px-4 py-2 text-xs font-medium text-ink hover:border-ink/30"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Acara
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Simpan Portofolio
            </button>
          </div>
        </form>
      )}

      {tab === "testimoni" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSection({ testimonials: { ...content.testimonials, sample: false } }, "Testimoni klien disimpan.");
          }}
          className="space-y-6 rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div>
              <h2 className="font-serif text-xl font-medium text-ink">Ulasan &amp; Testimoni Klien</h2>
              <p className="text-xs text-stone">
                Gunakan ulasan asli dengan izin klien/WO, atau matikan sakelar bila belum ingin menampilkan testimoni.
              </p>
            </div>
            <div className="flex items-center gap-4">
              {content.testimonials.sample && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
                  Data contoh
                </span>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={content.testimonials.visible}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, testimonials: { ...c.testimonials, visible: e.target.checked } }))
                  }
                  className="h-4 w-4 accent-[#8F6F2E]"
                />
                Tampilkan seksi Testimoni di Beranda
              </label>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-brass/40 bg-ivory/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-brass-deep">
              Kutipan Utama (Tampil Besar)
            </p>
            <label className="block text-[12.5px] font-medium text-ink">
              Isi kutipan
              <textarea
                rows={3}
                required
                maxLength={500}
                className={`${inputCls} mt-1 resize-none`}
                value={content.testimonials.featured.quote}
                onChange={(e) => updateFeatured("quote", e.target.value)}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-[12.5px] font-medium text-ink">
                Nama klien / WO
                <input
                  required
                  maxLength={80}
                  className={`${inputCls} mt-1`}
                  value={content.testimonials.featured.name}
                  onChange={(e) => updateFeatured("name", e.target.value)}
                />
              </label>
              <label className="text-[12.5px] font-medium text-ink">
                Keterangan acara
                <input
                  maxLength={100}
                  className={`${inputCls} mt-1`}
                  placeholder="mis. Resepsi pernikahan, Bandung"
                  value={content.testimonials.featured.meta}
                  onChange={(e) => updateFeatured("meta", e.target.value)}
                />
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone">Testimoni Tambahan</p>
            {content.testimonials.more.map((t, idx) => (
              <div key={idx} className="space-y-3 rounded-2xl border border-line bg-ivory/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-stone">Ulasan tambahan #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeMoreTesti(idx)}
                    aria-label={`Hapus ulasan tambahan ${idx + 1}`}
                    className="rounded-lg border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <label className="block text-[12.5px] font-medium text-ink">
                  Isi kutipan
                  <textarea
                    rows={2}
                    required
                    maxLength={400}
                    className={`${inputCls} mt-1 resize-none`}
                    value={t.quote}
                    onChange={(e) => updateMoreTesti(idx, "quote", e.target.value)}
                  />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-[12.5px] font-medium text-ink">
                    Nama klien / WO
                    <input
                      required
                      maxLength={80}
                      className={`${inputCls} mt-1`}
                      value={t.name}
                      onChange={(e) => updateMoreTesti(idx, "name", e.target.value)}
                    />
                  </label>
                  <label className="text-[12.5px] font-medium text-ink">
                    Keterangan acara
                    <input
                      maxLength={100}
                      className={`${inputCls} mt-1`}
                      value={t.meta}
                      onChange={(e) => updateMoreTesti(idx, "meta", e.target.value)}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <button
              type="button"
              onClick={addMoreTesti}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory px-4 py-2 text-xs font-medium text-ink hover:border-ink/30"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Testimoni
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-2.5 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Simpan Testimoni
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
