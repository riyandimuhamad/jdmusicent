"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import themesData from "@/data/themes.json";
import packagesData from "@/data/packages.json";
import { usePackages } from "@/lib/package-pricing";
import { addonPrice, listPrice } from "@/lib/invitation-pricing";
import { mockDb } from "@/lib/supabase";
import { formatIDR } from "@/lib/utils";
import { titleCase } from "@/components/landing/PackagesSection";
import { Container, PageHeader } from "@/components/site/ui";
import ThemePicker from "@/components/site/ThemePicker";
import { allThemeFontsHref } from "@/components/invitations/ThemeThumbnail";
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

/** Packages that include a free digital invitation. */
const BONUS_PACKAGES = ["grand-band-prestige"];
const MIN_DAYS = 14;

function isoDate(d) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

function BookingForm() {
  const router = useRouter();
  const params = useSearchParams();
  const packages = usePackages();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    mockDb.getSettings().then(setSettings).catch(() => {});
  }, []);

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
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [waUrl, setWaUrl] = useState("");

  const pkg = packages.find((p) => p.id === packageId) || null;
  const theme = themesData.find((t) => t.id === themeId) || themesData[0];
  const bonus = Boolean(pkg && BONUS_PACKAGES.includes(pkg.id));
  const invitationPrice = withInvitation ? (bonus ? 0 : addonPrice(theme, settings)) : 0;
  const invitationList = withInvitation ? listPrice(theme, settings) : 0;
  const total = (pkg?.price || 0) + invitationPrice;
  const listTotal = (pkg?.originalPrice || pkg?.price || 0) + invitationList;
  const savings = pkg && listTotal > total ? listTotal - total : 0;

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + MIN_DAYS);

  const set = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: null }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Nama lengkap wajib diisi.";
    if (!form.whatsapp.trim()) e.whatsapp = "Nomor WhatsApp wajib diisi.";
    else if (!WA_REGEX.test(form.whatsapp.replace(/[\s-]+/g, ""))) e.whatsapp = "Gunakan format 08xx atau 62xx.";
    if (!form.date) e.date = "Pilih tanggal acara.";
    else if (new Date(form.date + "T00:00:00") < new Date(isoDate(minDate) + "T00:00:00"))
      e.date = `Pemesanan minimal ${MIN_DAYS} hari sebelum acara.`;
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
    const [y, m, d] = form.date.split("-");
    const invitationLine = withInvitation
      ? `${theme.name} (${bonus ? "bonus paket, gratis" : formatIDR(invitationPrice)})`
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
Total         : ${formatIDR(total)}

*Catatan*
${form.notes.trim() || "-"}

Apakah tanggal tersebut masih tersedia? Terima kasih.`;

    const url = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;

    try {
      await mockDb.addBooking({
        name: form.name,
        whatsapp: form.whatsapp,
        date: form.date,
        venue: form.venue,
        packageId,
        packageName: pkg.name,
        themeId: withInvitation ? theme.id : null,
        themeName: withInvitation ? theme.name : null,
        totalPrice: total,
        notes: form.notes,
      });
    } catch {
      // Booking tetap diteruskan lewat WhatsApp meski penyimpanan gagal.
    }

    setWaUrl(url);
    setSubmitting(false);
    window.open(url, "_blank", "noopener");
  };

  return (
    <div className="bg-ivory text-ink">
      <link rel="stylesheet" href={allThemeFontsHref()} precedence="default" />
      <PageHeader eyebrow="Booking live music" title="Cek ketersediaan tanggal acara Anda.">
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
                      min={isoDate(minDate)}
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
                    {BONUS_PACKAGES.includes(p.id) && (
                      <span className="mt-2 block text-[12.5px] text-brass-deep">Termasuk undangan digital gratis</span>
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

          <FormSection
            step={4}
            title="Undangan digital"
            description={
              bonus
                ? "Paket yang Anda pilih sudah termasuk satu undangan digital tanpa biaya tambahan."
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
                <span className="block text-[15px]">{bonus ? "Klaim undangan digital gratis" : "Tambahkan undangan digital"}</span>
                <span className="mt-0.5 block text-[13px] text-stone">
                  Nama tamu personal, RSVP, buku ucapan, galeri, peta, dan amplop digital.
                </span>
              </span>
            </label>
            {withInvitation && (
              <ThemePicker
                value={themeId}
                onChange={setThemeId}
                priceOf={(t) => addonPrice(t, settings)}
                listPriceOf={(t) => listPrice(t, settings)}
                freeLabel={bonus ? "Gratis" : undefined}
              />
            )}
          </FormSection>

          <FormSection step={5} title="Catatan">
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
              {withInvitation && (
                <SummaryRow
                  label={`Undangan · ${theme.name}`}
                  value={bonus ? "Gratis" : formatIDR(invitationPrice)}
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
              Anda akan diarahkan ke WhatsApp admin. Tanggal baru terkunci setelah DP 30% kami terima.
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
