"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import themesData from "@/data/themes.json";
import packagesData from "@/data/live-music-packages.json";
import { usePackages } from "@/lib/pricing/live-music";
import {
  bundledInvitationPrice,
  isBonusLivePackage,
  listPrice,
  normalizeBundling,
} from "@/lib/pricing/invitation";
import { getPackage, isPackageId } from "@/data/invitation-packages";
import { normalizeSiteContent } from "@/data/site-content";
import PackagePicker from "@/components/invitations/PackagePicker";
import { api } from "@/lib/api";
import { formatIDR } from "@/lib/utils";
import { titleCase } from "@/components/landing/PackagesSection";
import { Container, PageHeader } from "@/components/site/ui";
import ThemePicker from "@/components/invitations/ThemePicker";
import {
  ADMIN_WA,
  Field,
  FormSection,
  SummaryRow,
  TextArea,
  TextInput,
  WA_REGEX,
  WhatsAppDialog,
} from "@/components/site/form";

const MIN_DAYS = 14;
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function isoDate(d) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

function AvailabilityCalendar({ selectedDate, minIso, confirmedSet, pendingSet, onSelect }) {
  const initialRef = selectedDate || minIso;
  const [cursor, setCursor] = useState(() => {
    const [y, m] = initialRef.split("-").map(Number);
    return { year: y, month: m - 1 };
  });

  const cells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const out = [];
    for (let i = 0; i < startOffset; i++) out.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const mm = String(cursor.month + 1).padStart(2, "0");
      const dd = String(day).padStart(2, "0");
      out.push({ day, iso: `${cursor.year}-${mm}-${dd}` });
    }
    return out;
  }, [cursor.year, cursor.month]);

  const [minY, minM] = minIso.split("-").map(Number);
  const canPrev = cursor.year > minY || (cursor.year === minY && cursor.month > minM - 1);

  const shiftMonth = (delta) => {
    setCursor((c) => {
      const d = new Date(c.year, c.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  return (
    <div className="mt-4 rounded-xl border border-line bg-ivory/60 p-4">
      <div className="flex items-center justify-between">
        <p className="font-serif text-[16px] font-medium text-ink">
          {MONTH_NAMES[cursor.month]} {cursor.year}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            disabled={!canPrev}
            aria-label="Bulan sebelumnya"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink transition-colors hover:border-ink/30 disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Bulan berikutnya"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink transition-colors hover:border-ink/30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase tracking-wider text-stone">
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1">
            {w}
          </span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) return <span key={`e-${idx}`} />;
          const tooSoon = cell.iso < minIso;
          const confirmed = confirmedSet.has(cell.iso);
          const pending = !confirmed && pendingSet.has(cell.iso);
          const active = selectedDate === cell.iso;
          const disabled = tooSoon || confirmed;

          let cls = "border-transparent bg-white text-ink hover:border-ink/30";
          if (tooSoon) cls = "border-transparent bg-transparent text-stone/40 cursor-not-allowed";
          else if (confirmed) cls = "border-transparent bg-[#F9EAEA] text-[#9E2A2B] line-through cursor-not-allowed";
          else if (active) cls = "border-navy bg-navy text-white font-medium";
          else if (pending) cls = "border-[#E3C587] bg-[#FDF7E7] text-[#7A5917] hover:border-brass";

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(cell.iso)}
              title={
                confirmed
                  ? `${cell.iso}: Sudah terkonfirmasi`
                  : pending
                    ? `${cell.iso}: Sedang ditanyakan klien lain (belum DP)`
                    : tooSoon
                      ? `${cell.iso}: Minimal H-${MIN_DAYS}`
                      : `${cell.iso}: Tersedia`
              }
              className={`relative flex h-9 items-center justify-center rounded-lg border text-[13px] transition-colors ${cls}`}
            >
              {cell.day}
              {pending && !active && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-brass-deep" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-line pt-3 text-[12px] text-stone">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-line bg-white" />
          Tersedia
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-[#E3C587] bg-[#FDF7E7]" />
          Ditahan (belum DP)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#F9EAEA]" />
          Terisi penuh
        </span>
      </div>
    </div>
  );
}

function BookingForm() {
  const router = useRouter();
  const params = useSearchParams();
  const packages = usePackages();
  const [settings, setSettings] = useState(null);
  const [availability, setAvailability] = useState({ confirmedDates: [], pendingDates: [] });

  useEffect(() => {
    api.getSettings().then(setSettings).catch(() => {});
    api.getBookingAvailability().then(setAvailability).catch(() => {});
  }, []);

  const confirmedSet = useMemo(() => new Set(availability.confirmedDates || []), [availability.confirmedDates]);
  const pendingSet = useMemo(() => new Set(availability.pendingDates || []), [availability.pendingDates]);

  const [form, setForm] = useState({ name: "", whatsapp: "", date: "", venue: "", notes: "" });
  const [packageId, setPackageId] = useState(() => {
    const id = params.get("package");
    return packagesData.some((p) => p.id === id) ? id : "";
  });
  const [themeId, setThemeId] = useState(() => {
    const id = params.get("themeId");
    return themesData.some((t) => t.id === id) ? id : themesData[0].id;
  });
  const [withInvitation, setWithInvitation] = useState(() => themesData.some((t) => t.id === params.get("themeId")));
  const [invitationPackage, setInvitationPackage] = useState(() => {
    const id = params.get("paket");
    return isPackageId(id) ? id : "eksklusif";
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [waUrl, setWaUrl] = useState("");

  const pkg = packages.find((p) => p.id === packageId) || null;
  const theme = themesData.find((t) => t.id === themeId) || themesData[0];
  const bundling = normalizeBundling(settings);
  const freeTierPkg = getPackage(bundling.freeInvitationTier);
  const bonus = Boolean(pkg && isBonusLivePackage(pkg.id, settings));
  const includeInvitation = Boolean(bundling.enabled && withInvitation);
  const invPkg = getPackage(invitationPackage);
  const invitationPrice = includeInvitation ? bundledInvitationPrice(invPkg.id, settings, bonus) : 0;
  const invitationList = includeInvitation ? listPrice(invPkg.id, settings) : 0;
  const total = (pkg?.price || 0) + invitationPrice;
  const listTotal = (pkg?.originalPrice || pkg?.price || 0) + invitationList;
  const savings = pkg && listTotal > total ? listTotal - total : 0;
  const targetWa = normalizeSiteContent(settings?.content).contact.whatsapp || ADMIN_WA;

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + MIN_DAYS);
  const minIso = isoDate(minDate);

  const set = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: null }));
  };

  const selectCalendarDate = (iso) => {
    setForm((f) => ({ ...f, date: iso }));
    if (errors.date) setErrors((x) => ({ ...x, date: null }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Nama lengkap wajib diisi.";
    if (!form.whatsapp.trim()) e.whatsapp = "Nomor WhatsApp wajib diisi.";
    else if (!WA_REGEX.test(form.whatsapp.replace(/[\s-]+/g, ""))) e.whatsapp = "Gunakan format 08xx atau 62xx.";
    if (!form.date) e.date = "Pilih tanggal acara.";
    else if (new Date(form.date + "T00:00:00") < new Date(minIso + "T00:00:00"))
      e.date = `Pemesanan minimal ${MIN_DAYS} hari sebelum acara.`;
    else if (confirmedSet.has(form.date))
      e.date = "Tanggal tersebut sudah terisi (terkonfirmasi). Silakan pilih tanggal lain.";
    if (!form.venue.trim()) e.venue = "Nama dan alamat venue wajib diisi.";
    if (!pkg) e.package = "Pilih paket live music.";
    setErrors(e);
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    const first = Object.keys(e)[0];
    if (first) {
      document.querySelector(`[data-field="${first}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);

    let finalTotal = total;
    try {
      const saved = await api.addBooking({
        name: form.name,
        whatsapp: form.whatsapp,
        date: form.date,
        venue: form.venue,
        packageId,
        packageName: pkg.name,
        themeId: includeInvitation ? theme.id : null,
        themeName: includeInvitation ? theme.name : null,
        invitationPackage: includeInvitation ? invPkg.id : null,
        totalPrice: total,
        notes: form.notes,
      });
      if (typeof saved?.totalPrice === "number") finalTotal = saved.totalPrice;
      api.getBookingAvailability().then(setAvailability).catch(() => {});
    } catch (err) {
      if (err?.status === 409 || err?.status === 400) {
        setErrors((prev) => ({ ...prev, date: err.message }));
        setSubmitting(false);
        api.getBookingAvailability().then(setAvailability).catch(() => {});
        document.querySelector('[data-field="date"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      // Untuk gangguan jaringan/server sementara, booking tetap diteruskan lewat WhatsApp.
    }

    const [y, m, d] = form.date.split("-");
    const invitationLine = includeInvitation
      ? `Paket ${invPkg.name}, tema ${theme.name} (${invitationPrice === 0 ? "bonus paket, gratis" : formatIDR(invitationPrice)})`
      : "Tidak";

    const message = `Halo Admin JD Music, saya ingin menanyakan ketersediaan jadwal:

*DETAIL ACARA*
Nama          : ${form.name}
WhatsApp      : ${form.whatsapp}
Tanggal       : ${d}/${m}/${y}
Venue         : ${form.venue}

*PESANAN*
Paket musik   : ${titleCase(pkg.name)} (${formatIDR(pkg.price)})
Undangan      : ${invitationLine}
Total         : ${formatIDR(finalTotal)}

*Catatan*
${form.notes.trim() || "-"}

Apakah tanggal tersebut masih tersedia? Terima kasih.`;

    const url = `https://wa.me/${targetWa}?text=${encodeURIComponent(message)}`;

    setWaUrl(url);
    setSubmitting(false);
    window.open(url, "_blank", "noopener");
  };

  const selectedIsConfirmed = Boolean(form.date && confirmedSet.has(form.date));
  const selectedIsPending = Boolean(form.date && !selectedIsConfirmed && pendingSet.has(form.date));

  return (
    <div className="bg-ivory text-ink">
      <PageHeader decor="stave" eyebrow="Booking live music" title="Cek ketersediaan tanggal acara Anda.">
        Isi formulir singkat ini. Admin kami membalas lewat WhatsApp untuk mengonfirmasi jadwal, biasanya di hari
        yang sama.
      </PageHeader>

      <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={submit}
          noValidate
          className="space-y-10 rounded-2xl border border-line bg-white p-6 sm:p-9 lg:col-span-7"
        >
          <FormSection step={1} title="Kontak Anda">
            <div className="grid gap-5 sm:grid-cols-2">
              <div data-field="name">
                <Field label="Nama lengkap" required error={errors.name}>
                  {(a) => <TextInput {...a} name="name" value={form.name} onChange={set} autoComplete="name" error={errors.name} />}
                </Field>
              </div>
              <div data-field="whatsapp">
                <Field label="Nomor WhatsApp" required error={errors.whatsapp}>
                  {(a) => (
                    <TextInput
                      {...a}
                      name="whatsapp"
                      type="tel"
                      inputMode="tel"
                      value={form.whatsapp}
                      onChange={set}
                      placeholder="0812 3456 7890"
                      autoComplete="tel"
                      error={errors.whatsapp}
                    />
                  )}
                </Field>
              </div>
            </div>
          </FormSection>

          <FormSection step={2} title="Acara">
            <div className="grid gap-5 sm:grid-cols-[200px_1fr]">
              <div data-field="date">
                <Field label="Tanggal" required error={errors.date} hint={`Paling cepat ${MIN_DAYS} hari dari hari ini`}>
                  {(a) => (
                    <TextInput
                      {...a}
                      name="date"
                      type="date"
                      min={minIso}
                      suppressHydrationWarning
                      value={form.date}
                      onChange={set}
                      error={errors.date}
                    />
                  )}
                </Field>
              </div>
              <div data-field="venue">
                <Field label="Venue dan alamat" required error={errors.venue}>
                  {(a) => (
                    <TextInput
                      {...a}
                      name="venue"
                      value={form.venue}
                      onChange={set}
                      placeholder="Nama gedung, ruangan, kota"
                      error={errors.venue}
                    />
                  )}
                </Field>
              </div>
            </div>

            {selectedIsPending && !errors.date && (
              <p className="rounded-xl border border-[#E3C587] bg-[#FDF7E7] px-4 py-2.5 text-[13px] text-[#7A5917]">
                Tanggal ini sedang ditanyakan oleh klien lain tetapi belum dikunci DP—Anda masih dapat mengirim
                permintaan jadwal.
              </p>
            )}
            {selectedIsConfirmed && !errors.date && (
              <p className="rounded-xl border border-[#F2C6C6] bg-[#F9EAEA] px-4 py-2.5 text-[13px] text-[#9E2A2B]">
                Tanggal ini sudah terkonfirmasi penuh. Silakan pilih tanggal lain pada kalender di bawah.
              </p>
            )}

            <AvailabilityCalendar
              selectedDate={form.date}
              minIso={minIso}
              confirmedSet={confirmedSet}
              pendingSet={pendingSet}
              onSelect={selectCalendarDate}
            />
          </FormSection>

          <FormSection step={3} title="Paket live music">
            <div data-field="package" role="radiogroup" aria-label="Paket live music" className="grid gap-3 sm:grid-cols-2">
              {packages.map((p) => {
                const active = p.id === packageId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setPackageId(p.id);
                      setErrors((x) => ({ ...x, package: null }));
                    }}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      active ? "border-brass bg-ivory ring-1 ring-brass" : "border-line hover:border-ink/30"
                    }`}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-serif text-[17px]">{titleCase(p.name)}</span>
                      <span className="text-[14px]">{formatIDR(p.price)}</span>
                    </span>
                    <span className="mt-1 block text-[13px] text-stone">
                      {p.specifications?.personnel?.length} musisi · {p.soundSystem}
                    </span>
                    {isBonusLivePackage(p.id, settings) && (
                      <span className="mt-2 block text-[12.5px] text-brass-deep">
                        Termasuk undangan digital {freeTierPkg.name} gratis
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {errors.package && <p className="text-[13px] text-[#B3261E]">{errors.package}</p>}
            <Link href="/pricelist" className="inline-block text-[13.5px] text-stone underline underline-offset-4 hover:text-ink">
              Bandingkan isi tiap paket
            </Link>
          </FormSection>

          {bundling.enabled && (
            <FormSection
              step={4}
              title="Undangan digital"
              description={
                bonus
                  ? `Paket yang Anda pilih sudah termasuk undangan digital ${freeTierPkg.name} tanpa biaya.${
                      freeTierPkg.id !== "luxury"
                        ? " Pilih tingkat di atasnya cukup dengan menambah selisihnya."
                        : ""
                    }`
                  : "Pesan bersama paket musik untuk harga bundling yang lebih rendah dari harga satuan."
              }
            >
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-4 hover:border-ink/30">
                <input
                  type="checkbox"
                  checked={withInvitation}
                  onChange={(e) => setWithInvitation(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#8F6F2E]"
                />
                <span>
                  <span className="block text-[15px]">{bonus ? `Klaim undangan digital ${freeTierPkg.name} gratis` : "Tambahkan undangan digital"}</span>
                  <span className="mt-0.5 block text-[13px] text-stone">
                    Nama tamu personal, RSVP, buku ucapan, galeri, peta, dan amplop digital.
                  </span>
                </span>
              </label>
              {withInvitation && (
                <>
                  <p className="text-[13px] font-medium text-ink">Paket undangan</p>
                  <PackagePicker
                    value={invPkg.id}
                    onChange={setInvitationPackage}
                    priceOf={(id) => bundledInvitationPrice(id, settings, bonus)}
                    listPriceOf={(id) => listPrice(id, settings)}
                  />
                  <p className="pt-2 text-[13px] font-medium text-ink">Desain (semua tema bisa dipakai di paket mana pun)</p>
                  <ThemePicker value={themeId} onChange={setThemeId} />
                </>
              )}
            </FormSection>
          )}

          <FormSection step={bundling.enabled ? 5 : 4} title="Catatan">
            <Field label="Lagu wajib, kebutuhan MC, atau rider khusus">
              {(a) => (
                <TextArea
                  {...a}
                  name="notes"
                  rows={4}
                  value={form.notes}
                  onChange={set}
                  placeholder="Misalnya: lagu prosesi masuk, lagu untuk orang tua, jam mulai tampil"
                />
              )}
            </Field>
          </FormSection>

          <div className="flex items-baseline justify-between border-t border-line pt-6 lg:hidden">
            <span className="text-[14px] text-stone">Total</span>
            <span className="font-serif text-[24px]">{pkg ? formatIDR(total) : "–"}</span>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-navy px-6 py-3.5 text-[15px] font-medium text-white hover:bg-navy-soft disabled:opacity-60 lg:hidden"
          >
            {submitting ? "Memproses…" : "Kirim lewat WhatsApp"}
          </button>
        </form>

        <aside className="lg:sticky lg:top-[84px] lg:col-span-5">
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
            <h2 className="font-serif text-[22px] font-medium">Ringkasan</h2>
            <div className="mt-4 divide-y divide-line border-y border-line">
              <SummaryRow label="Paket" value={pkg ? titleCase(pkg.name) : "Belum dipilih"} muted={!pkg} />
              <SummaryRow label="Harga paket" value={pkg ? formatIDR(pkg.price) : "–"} muted={!pkg} />
              {includeInvitation && (
                <SummaryRow
                  label={`Undangan ${invPkg.name} · ${theme.name}`}
                  value={invitationPrice === 0 ? "Gratis" : formatIDR(invitationPrice)}
                />
              )}
              {savings > 0 && <SummaryRow label="Anda hemat" value={formatIDR(savings)} />}
            </div>
            <div className="flex items-baseline justify-between pt-5">
              <span className="text-[14px] text-stone">Total</span>
              <span className="font-serif text-[30px]">{pkg ? formatIDR(total) : "–"}</span>
            </div>
            <p className="mt-1 text-right text-[12.5px] text-stone">Termasuk sound system dan kru</p>
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="mt-6 hidden w-full rounded-full bg-navy px-6 py-3.5 text-[15px] font-medium text-white hover:bg-navy-soft disabled:opacity-60 lg:block"
            >
              {submitting ? "Memproses…" : "Kirim lewat WhatsApp"}
            </button>
            <p className="mt-4 text-[13px] leading-relaxed text-stone">
              Anda akan diarahkan ke WhatsApp admin. Tanggal baru terkunci setelah DP {settings?.payment?.dpPercent ?? 30}% kami terima. Invoice dan cara bayar dikirim admin setelah jadwal dicek. Data Anda
              dikelola sesuai{" "}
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

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ivory" />}>
      <BookingForm />
    </Suspense>
  );
}
