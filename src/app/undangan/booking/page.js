"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import themesData from "@/data/themes.json";
import { getThemeDesign } from "@/data/theme-designs";
import {
  getPackage,
  isPackageId,
  PORTRAIT_FRAMES,
  resolvePortraitFrameId,
  SONG_LIST,
} from "@/data/invitation-packages";
import FramePicker from "@/components/invitations/FramePicker";
import PackagePicker from "@/components/invitations/PackagePicker";
import { standalonePrice, listPrice, discountPercent } from "@/lib/pricing/invitation";
import { api } from "@/lib/api";
import { formatIDR } from "@/lib/utils";
import ThemeThumbnail from "@/components/invitations/ThemeThumbnail";
import ThemePicker from "@/components/invitations/ThemePicker";
import { Container, PageHeader } from "@/components/site/ui";
import {
  ADMIN_WA,
  Field,
  FormSection,
  SelectInput,
  SummaryRow,
  TextArea,
  TextInput,
  WA_REGEX,
  WhatsAppDialog,
} from "@/components/site/form";

const FAITHS = [
  ["islam", "Islam"],
  ["kristen", "Kristen / Katolik"],
  ["hindu", "Hindu"],
  ["tionghoa", "Tradisi Tionghoa"],
  ["umum", "Umum / lainnya"],
];

const CEREMONY_LABEL = {
  islam: "Akad nikah",
  kristen: "Pemberkatan",
  hindu: "Upacara pawiwahan",
  tionghoa: "Upacara sangjit / teapai",
  umum: "Upacara pernikahan",
};

const EMPTY = {
  clientName: "",
  clientWhatsapp: "",
  religion: "",
  groomName: "",
  groomNick: "",
  groomParents: "",
  brideName: "",
  brideNick: "",
  brideParents: "",
  akadDate: "",
  akadTime: "",
  akadVenue: "",
  resepsiDate: "",
  resepsiTime: "",
  venue: "",
  address: "",
  mapsLink: "",
  bgmTitle: "",
  bgmUrl: "",
  bgmStart: "",
  driveLink: "",
  sendViaWa: false,
  bankName: "",
  bankAccount: "",
  bankAccountName: "",
  bank2Name: "",
  bank2Account: "",
  bank2AccountName: "",
  bank3Name: "",
  bank3Account: "",
  bank3AccountName: "",
  giftAddress: "",
  videoUrl: "",
  livestreamUrl: "",
  notes: "",
};

function longDate(iso) {
  if (!iso) return "";
  return new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** "01:15" or "75" → 75 seconds. */
function toSeconds(v) {
  if (!v) return 0;
  const parts = String(v).split(/[:.]/).map(Number);
  if (parts.some(Number.isNaN)) return 0;
  return parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0];
}

function isoToday() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function InvitationOrderForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [themeId, setThemeId] = useState(
    themesData.some((t) => t.id === params.get("themeId")) ? params.get("themeId") : themesData[0].id
  );
  const [changingTheme, setChangingTheme] = useState(false);
  const [packageId, setPackageId] = useState(() => (isPackageId(params.get("paket")) ? params.get("paket") : "eksklusif"));
  const [portraitFrame, setPortraitFrame] = useState(() => params.get("bingkai") || "auto");
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [waUrl, setWaUrl] = useState("");
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api.getSettings().then(setSettings).catch(() => {});
  }, []);

  const theme = themesData.find((t) => t.id === themeId) || themesData[0];
  const design = getThemeDesign(theme.id);
  const faith = form.religion || design.faith || "umum";
  const ceremony = CEREMONY_LABEL[faith] || CEREMONY_LABEL.umum;
  const pkg = getPackage(packageId);
  const activeFrame = resolvePortraitFrameId(portraitFrame, pkg.id);
  const activeFrameLabel = PORTRAIT_FRAMES.find((f) => f.id === activeFrame)?.label || "Bawaan tema";
  const price = standalonePrice(pkg.id, settings);
  const was = listPrice(pkg.id, settings);
  const pct = discountPercent(pkg.id, settings);
  const accounts = [
    [form.bankName, form.bankAccount, form.bankAccountName],
    [form.bank2Name, form.bank2Account, form.bank2AccountName],
    [form.bank3Name, form.bank3Account, form.bank3AccountName],
  ].slice(0, pkg.limits.accounts);

  const set = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: null }));
  };

  const validate = () => {
    const e = {};
    if (!form.clientName.trim()) e.clientName = "Nama Anda wajib diisi.";
    if (!form.clientWhatsapp.trim()) e.clientWhatsapp = "Nomor WhatsApp wajib diisi.";
    else if (!WA_REGEX.test(form.clientWhatsapp.replace(/[\s-]+/g, ""))) e.clientWhatsapp = "Gunakan format 08xx atau 62xx.";
    if (!form.groomName.trim()) e.groomName = "Nama lengkap mempelai pria wajib diisi.";
    if (!form.brideName.trim()) e.brideName = "Nama lengkap mempelai wanita wajib diisi.";
    const today = isoToday();
    if (!form.akadDate) e.akadDate = "Tanggal wajib diisi.";
    else if (form.akadDate < today) e.akadDate = "Tanggal sudah lewat.";
    if (!form.resepsiDate) e.resepsiDate = "Tanggal wajib diisi.";
    else if (form.resepsiDate < today) e.resepsiDate = "Tanggal sudah lewat.";
    else if (form.akadDate && form.resepsiDate < form.akadDate) e.resepsiDate = `Resepsi tidak boleh sebelum ${ceremony.toLowerCase()}.`;
    if (!form.venue.trim()) e.venue = "Nama venue resepsi wajib diisi.";
    setErrors(e);
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    const first = Object.keys(e)[0];
    if (first) {
      document.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    setSubmitting(true);

    const dmy = (iso) => (iso ? iso.split("-").reverse().join("/") : "-");
    const message = `Halo Admin JD Music, saya ingin memesan undangan digital.

*PEMESAN*
Nama           : ${form.clientName}
WhatsApp       : ${form.clientWhatsapp}
Paket          : ${pkg.name}
Tema           : ${theme.name}
Harga          : ${formatIDR(price)}

*MEMPELAI*
Pria           : ${form.groomName} (${form.groomNick || "-"})
Orang tua      : ${form.groomParents || "-"}
Wanita         : ${form.brideName} (${form.brideNick || "-"})
Orang tua      : ${form.brideParents || "-"}
Agama/tradisi  : ${FAITHS.find(([k]) => k === faith)?.[1] || "-"}
Bingkai foto   : ${activeFrameLabel} (${pkg.frameLabel})

*ACARA*
${ceremony}: ${dmy(form.akadDate)}, ${form.akadTime || "-"} ${form.akadVenue ? `di ${form.akadVenue}` : ""}
Resepsi        : ${dmy(form.resepsiDate)}, ${form.resepsiTime || "-"}
Venue resepsi  : ${form.venue}
Alamat         : ${form.address || "-"}
Google Maps    : ${form.mapsLink || "-"}

*MEDIA*
Lagu latar     : ${form.bgmTitle || "-"} ${form.bgmUrl ? `(${form.bgmUrl})` : ""}
Mulai di       : ${form.bgmStart || "-"}
Foto           : ${form.sendViaWa ? "Dikirim lewat WhatsApp" : form.driveLink || "-"} (maks. ${pkg.limits.photos} foto)${
      pkg.features.video ? `\nVideo          : ${form.videoUrl || "-"}` : ""
    }${pkg.features.livestream ? `\nSiaran langsung: ${form.livestreamUrl || "-"}` : ""}

*AMPLOP DIGITAL*
${accounts.filter(([, acc]) => acc).map(([b, acc, n]) => `${b || "-"} ${acc} a.n. ${n || "-"}`).join("\n") || "-"}${
      pkg.features.giftAddress && form.giftAddress ? `\nAlamat kado: ${form.giftAddress}` : ""
    }

*Catatan*
${form.notes.trim() || "-"}

Terima kasih.`;

    const url = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;
    const akadLabel = longDate(form.akadDate);
    const resepsiLabel = longDate(form.resepsiDate);

    try {
      await api.orderInvitation({
        groom: form.groomName.trim(),
        bride: form.brideName.trim(),
        groomNick: form.groomNick.trim() || undefined,
        brideNick: form.brideNick.trim() || undefined,
        short: `${form.groomNick || form.groomName} & ${form.brideNick || form.brideName}`,
        parentsGroom: form.groomParents.trim(),
        parentsBride: form.brideParents.trim(),
        religion: faith,
        themeId: theme.id,
        tier: pkg.id,
        eventDateISO: form.akadDate || form.resepsiDate,
        dateStr: akadLabel || resepsiLabel,
        akad: { date: akadLabel, time: form.akadTime, venue: form.akadVenue },
        resepsi: {
          date: resepsiLabel,
          time: form.resepsiTime,
          venue: form.venue,
          address: form.address,
          mapUrl: form.mapsLink,
        },
        assets: {
          gallery: [],
          portraitFrame: activeFrame,
          bgmTitle: form.bgmTitle,
          // Reference link for the admin, who uploads a playable audio file.
          bgmRef: form.bgmUrl,
          bgmStart: toSeconds(form.bgmStart),
          driveLink: form.driveLink,
          videoUrl: pkg.features.video ? form.videoUrl : "",
        },
        gift: {
          bank: form.bankName,
          account: form.bankAccount,
          name: form.bankAccountName,
          address: pkg.features.giftAddress ? form.giftAddress : "",
        },
        gifts: accounts.slice(1).filter(([, acc]) => acc).map(([bank, account, name]) => ({ bank, account, name })),
        livestream: pkg.features.livestream && form.livestreamUrl ? { url: form.livestreamUrl } : undefined,
      });
    } catch {
      // Pesanan tetap diteruskan lewat WhatsApp meski penyimpanan gagal.
    }

    setWaUrl(url);
    setSubmitting(false);
    window.open(url, "_blank", "noopener");
  };

  const input = (name, label, opts = {}) => (
    <Field label={label} required={opts.required} error={errors[name]} hint={opts.hint} className={opts.className}>
      {(a) => (
        <TextInput
          {...a}
          name={name}
          type={opts.type || "text"}
          value={form[name]}
          onChange={set}
          placeholder={opts.placeholder}
          inputMode={opts.inputMode}
          min={opts.min}
          suppressHydrationWarning={opts.type === "date" || undefined}
          error={errors[name]}
        />
      )}
    </Field>
  );

  return (
    <div className="bg-ivory text-ink">
      <PageHeader decor="frame" eyebrow="Pesan undangan digital" title="Lengkapi data undangan Anda.">
        Tim kami menyusun undangan dari data ini dan mengirimkan tautan pratinjau lewat WhatsApp sebelum
        disebarkan ke tamu.
      </PageHeader>

      <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:items-start">
        <form onSubmit={submit} noValidate className="space-y-10 rounded-2xl border border-line bg-white p-6 sm:p-9 lg:col-span-8">
          <FormSection
            step={1}
            title="Paket"
            description="Semua tema bisa dipakai di paket mana pun. Paket menentukan fitur, sampul pembuka, dan layanan."
          >
            <PackagePicker
              value={pkg.id}
              onChange={setPackageId}
              priceOf={(id) => standalonePrice(id, settings)}
              listPriceOf={(id) => listPrice(id, settings)}
            />
            <Link href="/undangan#paket" className="inline-block text-[13px] text-stone underline underline-offset-4 hover:text-ink">
              Bandingkan isi tiap paket
            </Link>
          </FormSection>

          <FormSection step={2} title="Tema">
            {!changingTheme ? (
              <div className="flex items-center gap-4 rounded-xl border border-line p-3">
                <ThemeThumbnail eager themeId={theme.id} className="aspect-[4/5] w-20 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-[19px]">{theme.name}</p>
                  <p className="text-[13px] text-stone">{design.region || theme.vibe.split(",")[0]}</p>
                  <Link
                    href={`/demo/${theme.id}?to=Tamu+Undangan&paket=${pkg.id}${activeFrame !== "auto" ? `&bingkai=${activeFrame}` : ""}`}
                    target="_blank"
                    className="mt-1 inline-block text-[13px] text-brass-deep underline underline-offset-4"
                  >
                    Lihat contoh
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => setChangingTheme(true)}
                  className="shrink-0 rounded-full border border-ink/15 px-4 py-2 text-[13.5px] hover:border-ink/35"
                >
                  Ganti
                </button>
              </div>
            ) : (
              <>
                <ThemePicker value={themeId} onChange={setThemeId} />
                <button
                  type="button"
                  onClick={() => setChangingTheme(false)}
                  className="rounded-full bg-navy px-5 py-2.5 text-[14px] font-medium text-white hover:bg-navy-soft"
                >
                  Pakai {theme.name}
                </button>
              </>
            )}
          </FormSection>

          <FormSection step={3} title="Kontak pemesan">
            <div className="grid gap-5 sm:grid-cols-2">
              {input("clientName", "Nama Anda", { required: true })}
              {input("clientWhatsapp", "Nomor WhatsApp", { required: true, type: "tel", inputMode: "tel", placeholder: "0812 3456 7890" })}
            </div>
          </FormSection>

          <FormSection step={4} title="Mempelai" description="Nama ditulis persis seperti yang ingin tampil di undangan.">
            <Field label="Agama atau tradisi" hint="Menentukan salam pembuka, kutipan, dan sebutan acara di undangan.">
              {(a) => (
                <SelectInput {...a} name="religion" value={form.religion} onChange={set}>
                  <option value="">Ikuti tema ({FAITHS.find(([k]) => k === design.faith)?.[1] || "Umum"})</option>
                  {FAITHS.map(([k, l]) => (
                    <option key={k} value={k}>{l}</option>
                  ))}
                </SelectInput>
              )}
            </Field>
            <div className="grid gap-6 sm:grid-cols-2">
              <fieldset className="space-y-4 rounded-xl bg-ivory/70 p-4">
                <legend className="px-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-stone">Mempelai pria</legend>
                {input("groomName", "Nama lengkap", { required: true })}
                {input("groomNick", "Nama panggilan")}
                {input("groomParents", "Nama orang tua", { placeholder: "Bapak … & Ibu …" })}
              </fieldset>
              <fieldset className="space-y-4 rounded-xl bg-ivory/70 p-4">
                <legend className="px-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-stone">Mempelai wanita</legend>
                {input("brideName", "Nama lengkap", { required: true })}
                {input("brideNick", "Nama panggilan")}
                {input("brideParents", "Nama orang tua", { placeholder: "Bapak … & Ibu …" })}
              </fieldset>
            </div>
            <div className="space-y-2 pt-2">
              <p className="text-[13.5px] font-medium text-ink">Bingkai foto mempelai</p>
              <p className="text-[12.5px] text-stone">{pkg.frameLabel}</p>
              <FramePicker
                value={activeFrame}
                onChange={setPortraitFrame}
                packageId={pkg.id}
                themeFrame={design.frame}
              />
            </div>
          </FormSection>

          <FormSection step={5} title="Waktu dan tempat">
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-stone">{ceremony}</p>
            <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
              {input("akadDate", "Tanggal", { required: true, type: "date", min: isoToday() })}
              {input("akadTime", "Waktu", { placeholder: "08.00 – 10.00 WIB" })}
            </div>
            {input("akadVenue", "Tempat", { hint: "Kosongkan bila sama dengan venue resepsi." })}

            <p className="pt-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-stone">Resepsi</p>
            <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
              {input("resepsiDate", "Tanggal", { required: true, type: "date", min: form.akadDate || isoToday() })}
              {input("resepsiTime", "Waktu", { placeholder: "11.00 – 14.00 WIB" })}
            </div>
            {input("venue", "Nama venue", { required: true, placeholder: "Nama gedung atau rumah" })}
            {input("address", "Alamat", { placeholder: "Jalan, kota" })}
            {input("mapsLink", "Tautan Google Maps", { type: "url", placeholder: "https://maps.app.goo.gl/…" })}
          </FormSection>

          <FormSection step={6} title="Musik, foto, dan video">
            {pkg.features.musicRequest ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {input("bgmTitle", "Judul lagu latar", { hint: "Boleh lagu apa saja." })}
                {input("bgmUrl", "Tautan lagu", { type: "url", placeholder: "YouTube atau Spotify", hint: "Sebagai referensi; tim kami yang menyiapkan berkas audionya." })}
              </div>
            ) : (
              <Field label="Lagu latar" hint="Paket Premium memilih dari daftar ini. Ingin lagu lain? Pilih paket Eksklusif.">
                {(a) => (
                  <SelectInput {...a} name="bgmTitle" value={form.bgmTitle} onChange={set}>
                    <option value="">Pilihkan oleh tim</option>
                    {SONG_LIST.map((song) => (
                      <option key={song} value={song}>{song}</option>
                    ))}
                  </SelectInput>
                )}
              </Field>
            )}
            {input("bgmStart", "Mulai diputar dari", { placeholder: "01:15", className: "sm:max-w-[200px]" })}
            {input("driveLink", "Folder foto prewedding", {
              type: "url",
              placeholder: "Google Drive atau Dropbox",
              hint: `Paket ${pkg.name} menampilkan hingga ${pkg.limits.photos} foto di galeri.`,
            })}
            {pkg.features.video &&
              input("videoUrl", "Tautan video prewedding (YouTube)", { type: "url", placeholder: "https://youtu.be/…" })}
            {pkg.features.livestream &&
              input("livestreamUrl", "Tautan siaran langsung", {
                type: "url",
                placeholder: "YouTube Live atau Zoom",
                hint: "Opsional. Kosongkan bila tidak ada; bisa ditambahkan nanti lewat portal.",
              })}
            <label className="flex items-center gap-3 text-[14px]">
              <input type="checkbox" name="sendViaWa" checked={form.sendViaWa} onChange={set} className="h-4 w-4 accent-[#8F6F2E]" />
              Saya akan mengirim foto lewat WhatsApp
            </label>
          </FormSection>

          <FormSection
            step={7}
            title="Amplop digital"
            description={`Ditampilkan di undangan untuk tamu yang ingin mengirim hadiah. Paket ${pkg.name}: ${pkg.limits.accounts} rekening${
              pkg.features.qris ? " + QRIS (unggah lewat portal klien)" : ""
            }.`}
          >
            <div className="grid gap-5 sm:grid-cols-3">
              {input("bankName", "Bank / e-wallet", { placeholder: "BCA" })}
              {input("bankAccount", "Nomor rekening", { inputMode: "numeric" })}
              {input("bankAccountName", "Atas nama")}
            </div>
            {pkg.limits.accounts >= 2 && (
              <div className="grid gap-5 sm:grid-cols-3">
                {input("bank2Name", "Bank kedua", { placeholder: "Mandiri" })}
                {input("bank2Account", "Nomor rekening", { inputMode: "numeric" })}
                {input("bank2AccountName", "Atas nama")}
              </div>
            )}
            {pkg.limits.accounts >= 3 && (
              <div className="grid gap-5 sm:grid-cols-3">
                {input("bank3Name", "Bank ketiga", { placeholder: "GoPay" })}
                {input("bank3Account", "Nomor rekening / HP", { inputMode: "numeric" })}
                {input("bank3AccountName", "Atas nama")}
              </div>
            )}
            {pkg.features.giftAddress &&
              input("giftAddress", "Alamat kirim kado", { placeholder: "Alamat lengkap untuk kado fisik" })}
          </FormSection>

          <FormSection step={8} title="Catatan">
            <Field label="Permintaan tambahan">
              {(a) => (
                <TextArea {...a} name="notes" rows={4} value={form.notes} onChange={set} placeholder="Misalnya: kutipan pilihan, urutan foto, tautan video" />
              )}
            </Field>
          </FormSection>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-navy px-6 py-3.5 text-[15px] font-medium text-white hover:bg-navy-soft disabled:opacity-60 lg:hidden"
          >
            {submitting ? "Memproses…" : "Kirim lewat WhatsApp"}
          </button>
        </form>

        <aside className="lg:sticky lg:top-[84px] lg:col-span-4">
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-7">
            <ThemeThumbnail
              eager
              themeId={theme.id}
              names={[form.groomNick || form.groomName.split(" ")[0] || "Arya", form.brideNick || form.brideName.split(" ")[0] || "Nadia"]}
              date={form.akadDate ? form.akadDate.split("-").reverse().join(" . ") : "19 . 06 . 2027"}
              className="aspect-[4/5] rounded-lg"
            />
            <div className="mt-5 divide-y divide-line border-y border-line">
              <SummaryRow label="Paket" value={pkg.name} />
              <SummaryRow label="Tema" value={theme.name} />
              <SummaryRow label="Sampul" value={pkg.coverLabel.replace("Sampul ", "")} />
              <SummaryRow label="Masa aktif" value={`${pkg.activeMonths} bulan`} />
              {was > price && <SummaryRow label="Harga normal" value={<span className="line-through">{formatIDR(was)}</span>} muted />}
            </div>
            <div className="flex items-baseline justify-between pt-5">
              <span className="text-[14px] text-stone">Total{pct ? ` · hemat ${pct}%` : ""}</span>
              <span className="font-serif text-[28px]">{formatIDR(price)}</span>
            </div>
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="mt-6 hidden w-full rounded-full bg-navy px-6 py-3.5 text-[15px] font-medium text-white hover:bg-navy-soft disabled:opacity-60 lg:block"
            >
              {submitting ? "Memproses…" : "Kirim lewat WhatsApp"}
            </button>
            <p className="mt-4 text-[13px] leading-relaxed text-stone">
              Memesan band juga?{" "}
              <Link href={`/booking?themeId=${theme.id}&paket=${pkg.id}`} className="text-ink underline underline-offset-4">
                Pesan bersama paket live music
              </Link>{" "}
              untuk harga bundling. Data Anda dikelola sesuai{" "}
              <Link href="/privasi" className="text-ink underline underline-offset-4">
                Kebijakan Privasi
              </Link>
              .
            </p>
          </div>
        </aside>
      </Container>

      <WhatsAppDialog open={Boolean(waUrl)} url={waUrl} onClose={() => setWaUrl("")} onHome={() => router.push("/")} />
    </div>
  );
}

export default function UndanganBookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ivory" />}>
      <InvitationOrderForm />
    </Suspense>
  );
}
