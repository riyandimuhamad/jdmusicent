"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import themesData from "@/data/themes.json";
import { getThemeDesign, themeTier } from "@/data/theme-designs";
import { standalonePrice, listPrice, discountPercent } from "@/lib/invitation-pricing";
import { mockDb } from "@/lib/supabase";
import { formatIDR } from "@/lib/utils";
import ThemeThumbnail from "@/components/invitations/ThemeThumbnail";
import ThemePicker from "@/components/site/ThemePicker";
import { allThemeFontsHref } from "@/components/invitations/ThemeThumbnail";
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

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .split(/\s+/)[0];
}

function InvitationOrderForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [themeId, setThemeId] = useState(
    themesData.some((t) => t.id === params.get("themeId")) ? params.get("themeId") : themesData[0].id
  );
  const [changingTheme, setChangingTheme] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [waUrl, setWaUrl] = useState("");
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    mockDb.getSettings().then(setSettings).catch(() => {});
  }, []);

  const theme = themesData.find((t) => t.id === themeId) || themesData[0];
  const design = getThemeDesign(theme.id);
  const faith = form.religion || design.faith || "umum";
  const ceremony = CEREMONY_LABEL[faith] || CEREMONY_LABEL.umum;
  const price = standalonePrice(theme, settings);
  const was = listPrice(theme, settings);
  const pct = discountPercent(theme, settings);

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
Tema           : ${theme.name} (${themeTier(theme)})
Harga          : ${formatIDR(price)}

*MEMPELAI*
Pria           : ${form.groomName} (${form.groomNick || "-"})
Orang tua      : ${form.groomParents || "-"}
Wanita         : ${form.brideName} (${form.brideNick || "-"})
Orang tua      : ${form.brideParents || "-"}
Agama/tradisi  : ${FAITHS.find(([k]) => k === faith)?.[1] || "-"}

*ACARA*
${ceremony}: ${dmy(form.akadDate)}, ${form.akadTime || "-"} ${form.akadVenue ? `di ${form.akadVenue}` : ""}
Resepsi        : ${dmy(form.resepsiDate)}, ${form.resepsiTime || "-"}
Venue resepsi  : ${form.venue}
Alamat         : ${form.address || "-"}
Google Maps    : ${form.mapsLink || "-"}

*MEDIA*
Lagu latar     : ${form.bgmTitle || "-"} ${form.bgmUrl ? `(${form.bgmUrl})` : ""}
Mulai di       : ${form.bgmStart || "-"}
Foto           : ${form.sendViaWa ? "Dikirim lewat WhatsApp" : form.driveLink || "-"}

*AMPLOP DIGITAL*
${form.bankAccount ? `${form.bankName || "-"} ${form.bankAccount} a.n. ${form.bankAccountName || "-"}` : "-"}

*Catatan*
${form.notes.trim() || "-"}

Terima kasih.`;

    const url = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;
    const akadLabel = longDate(form.akadDate);
    const resepsiLabel = longDate(form.resepsiDate);

    try {
      const base = `${slugify(form.groomNick || form.groomName) || "mempelai"}-${slugify(form.brideNick || form.brideName) || "mempelai"}`;
      let id = base;
      for (let n = 2; n < 20 && (await mockDb.getClient(id).catch(() => null)); n++) id = `${base}-${n}`;
      await mockDb.addClient({
        id,
        groom: form.groomName.trim(),
        bride: form.brideName.trim(),
        groomNick: form.groomNick.trim() || undefined,
        brideNick: form.brideNick.trim() || undefined,
        short: `${form.groomNick || form.groomName} & ${form.brideNick || form.brideName}`,
        parentsGroom: form.groomParents.trim(),
        parentsBride: form.brideParents.trim(),
        religion: faith,
        themeId: theme.id,
        eventDateISO: form.akadDate || form.resepsiDate,
        dateStr: akadLabel || resepsiLabel,
        status: "Nonaktif",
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
          bgmTitle: form.bgmTitle,
          // Reference link for the admin, who uploads a playable audio file.
          bgmRef: form.bgmUrl,
          bgmStart: toSeconds(form.bgmStart),
          driveLink: form.driveLink,
        },
        gift: { bank: form.bankName, account: form.bankAccount, name: form.bankAccountName },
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
      <link rel="stylesheet" href={allThemeFontsHref()} precedence="default" />
      <PageHeader eyebrow="Pesan undangan digital" title="Lengkapi data undangan Anda.">
        Tim kami menyusun undangan dari data ini dan mengirimkan tautan pratinjau lewat WhatsApp sebelum
        disebarkan ke tamu.
      </PageHeader>

      <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:items-start">
        <form onSubmit={submit} noValidate className="space-y-10 rounded-2xl border border-line bg-white p-6 sm:p-9 lg:col-span-8">
          <FormSection step={1} title="Tema">
            {!changingTheme ? (
              <div className="flex items-center gap-4 rounded-xl border border-line p-3">
                <ThemeThumbnail themeId={theme.id} className="aspect-[4/5] w-20 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-[19px]">{theme.name}</p>
                  <p className="text-[13px] text-stone">
                    {themeTier(theme)}
                    {design.region ? ` · ${design.region}` : ""}
                  </p>
                  <Link href={`/demo/${theme.id}?to=Tamu+Undangan`} target="_blank" className="mt-1 inline-block text-[13px] text-brass-deep underline underline-offset-4">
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
                <ThemePicker
                  value={themeId}
                  onChange={setThemeId}
                  priceOf={(t) => standalonePrice(t, settings)}
                  listPriceOf={(t) => listPrice(t, settings)}
                />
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

          <FormSection step={2} title="Kontak pemesan">
            <div className="grid gap-5 sm:grid-cols-2">
              {input("clientName", "Nama Anda", { required: true })}
              {input("clientWhatsapp", "Nomor WhatsApp", { required: true, type: "tel", inputMode: "tel", placeholder: "0812 3456 7890" })}
            </div>
          </FormSection>

          <FormSection step={3} title="Mempelai" description="Nama ditulis persis seperti yang ingin tampil di undangan.">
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
          </FormSection>

          <FormSection step={4} title="Waktu dan tempat">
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

          <FormSection step={5} title="Musik dan foto">
            <div className="grid gap-5 sm:grid-cols-2">
              {input("bgmTitle", "Judul lagu latar")}
              {input("bgmUrl", "Tautan lagu", { type: "url", placeholder: "YouTube atau Spotify", hint: "Sebagai referensi; tim kami yang menyiapkan berkas audionya." })}
            </div>
            {input("bgmStart", "Mulai diputar dari", { placeholder: "01:15", className: "sm:max-w-[200px]" })}
            {input("driveLink", "Folder foto prewedding", { type: "url", placeholder: "Google Drive atau Dropbox" })}
            <label className="flex items-center gap-3 text-[14px]">
              <input type="checkbox" name="sendViaWa" checked={form.sendViaWa} onChange={set} className="h-4 w-4 accent-[#8F6F2E]" />
              Saya akan mengirim foto lewat WhatsApp
            </label>
          </FormSection>

          <FormSection step={6} title="Amplop digital" description="Ditampilkan di undangan untuk tamu yang ingin mengirim hadiah.">
            <div className="grid gap-5 sm:grid-cols-3">
              {input("bankName", "Bank / e-wallet", { placeholder: "BCA" })}
              {input("bankAccount", "Nomor rekening", { inputMode: "numeric" })}
              {input("bankAccountName", "Atas nama")}
            </div>
          </FormSection>

          <FormSection step={7} title="Catatan">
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
              themeId={theme.id}
              names={[form.groomNick || form.groomName.split(" ")[0] || "Arya", form.brideNick || form.brideName.split(" ")[0] || "Nadia"]}
              date={form.akadDate ? form.akadDate.split("-").reverse().join(" . ") : "19 . 06 . 2027"}
              className="aspect-[4/5] rounded-lg"
            />
            <div className="mt-5 divide-y divide-line border-y border-line">
              <SummaryRow label="Tema" value={theme.name} />
              <SummaryRow label="Kelas" value={themeTier(theme)} />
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
              <Link href={`/booking?themeId=${theme.id}`} className="text-ink underline underline-offset-4">
                Pesan bersama paket live music
              </Link>{" "}
              untuk harga bundling.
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
