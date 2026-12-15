import Image from "next/image";
import { notFound } from "next/navigation";
import { getPackage } from "@/data/invitation-packages";
import { db } from "@/server/db";
import {
  STATE_LABEL,
  checkInvoiceToken,
  invoiceNumber,
  midtransEnabled,
  paymentSettings,
  paymentSummary,
} from "@/server/payments";
import InvoiceActions from "./InvoiceActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invoice", robots: { index: false, follow: false } };

const WA = process.env.NEXT_PUBLIC_ADMIN_WA || "6285147746761";
const rp = (n) => `Rp${Number(n || 0).toLocaleString("id-ID")}`;
const longDate = (iso) => {
  const d = new Date(String(iso).length === 10 ? `${iso}T00:00:00` : iso);
  return Number.isNaN(d.getTime())
    ? String(iso || "-")
    : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
};
const titleCase = (s) => String(s || "").toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

const KIND = { dp: "Uang muka (DP)", pelunasan: "Pelunasan", lainnya: "Pembayaran" };
const METHOD = { transfer: "Transfer bank", tunai: "Tunai", midtrans: "Pembayaran online" };
const STATUS = { lunas: "Diterima", menunggu: "Menunggu", gagal: "Gagal", kedaluwarsa: "Kedaluwarsa", batal: "Dibatalkan" };

export default async function InvoicePage({ params, searchParams }) {
  const { id } = await params;
  const { t } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !checkInvoiceToken(id, t)) notFound();
  const booking = await db().getBooking(id);
  if (!booking) notFound();
  const [payments, settings] = await Promise.all([db().listPayments(id), db().getSettings()]);
  const cfg = paymentSettings(settings);
  const sum = paymentSummary(booking, payments, settings);
  const no = invoiceNumber(booking);
  const cancelled = booking.status === "Ditolak";
  // Abandoned online attempts are noise for the client; received payments and manual records are shown.
  const shown = payments.filter((p) => p.status === "lunas" || p.method !== "midtrans");

  return (
    <div className="min-h-screen bg-ivory py-8 text-ink print:bg-white print:py-0">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <InvoiceActions
          bookingId={booking.id}
          token={t}
          canPayDp={!cancelled && midtransEnabled() && sum.dpOutstanding >= 1000}
          canPayRest={!cancelled && midtransEnabled() && sum.remaining >= 1000 && sum.dpOutstanding < 1000}
          dpOutstanding={sum.dpOutstanding}
          remaining={sum.remaining}
          waText={`Halo Admin JD Music, saya ingin konfirmasi pembayaran invoice ${no} atas nama ${booking.name}.`}
          wa={WA}
        />

        <article className="mt-4 overflow-hidden rounded-3xl border border-line bg-white shadow-sm print:mt-0 print:rounded-none print:border-0 print:shadow-none">
          <header className="flex flex-col gap-6 bg-navy px-6 py-7 text-white sm:flex-row sm:items-start sm:justify-between sm:px-10 print:bg-white print:text-ink print:px-0">
            <div className="flex items-center gap-3">
              <span className="relative h-11 w-11 overflow-hidden rounded-xl">
                <Image src="/logo-3d.png" alt="" fill sizes="44px" className="object-cover" />
              </span>
              <div>
                <p className="font-serif text-xl">JD Music Entertainment</p>
                <p className="text-[12px] text-white/70 print:text-stone">Live band & undangan digital · Bandung</p>
              </div>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass print:text-brass-deep">Invoice</p>
              <p className="mt-1 font-mono text-lg">{no}</p>
              <p className="text-[12.5px] text-white/70 print:text-stone">Diterbitkan {longDate(booking.created_at)}</p>
            </div>
          </header>

          {cancelled && (
            <p role="status" className="border-b border-red-200 bg-red-50 px-6 py-3 text-sm text-red-800 sm:px-10">
              Pesanan ini sudah dibatalkan. Hubungi admin bila ada pertanyaan.
            </p>
          )}

          <section className="grid gap-6 border-b border-line px-6 py-7 sm:grid-cols-2 sm:px-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone">Ditagihkan kepada</p>
              <p className="mt-2 font-medium">{booking.name}</p>
              <p className="text-sm text-stone">{booking.whatsapp}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone">Acara</p>
              <p className="mt-2 font-medium">{longDate(booking.date)}</p>
              <p className="text-sm text-stone">{booking.venue}</p>
            </div>
          </section>

          <section className="px-6 py-7 sm:px-10">
            <table className="w-full text-sm">
              <caption className="sr-only">Rincian pesanan</caption>
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-[0.16em] text-stone">
                  <th scope="col" className="pb-3 font-semibold">Keterangan</th>
                  <th scope="col" className="pb-3 text-right font-semibold">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-line/70">
                  <td className="py-4 pr-4">
                    <p className="font-medium">Live music · {titleCase(booking.packageName)}</p>
                    {booking.themeName && (
                      <p className="mt-0.5 text-stone">
                        Termasuk undangan digital {getPackage(booking.invitationPackage)?.name || ""} · tema {booking.themeName}
                      </p>
                    )}
                    <p className="mt-0.5 text-stone">Sound system dan kru</p>
                  </td>
                  <td className="py-4 text-right align-top font-medium">{rp(sum.total)}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" className="pt-4 text-left font-normal text-stone">Total</th>
                  <td className="pt-4 text-right font-serif text-xl">{rp(sum.total)}</td>
                </tr>
                <tr>
                  <th scope="row" className="pt-2 text-left font-normal text-stone">
                    DP {sum.dpPercent}% <span className="text-[12.5px]">(paling lambat {longDate(sum.dpDue)})</span>
                  </th>
                  <td className="pt-2 text-right">{rp(sum.dp)}</td>
                </tr>
                <tr>
                  <th scope="row" className="pt-2 text-left font-normal text-stone">Sudah dibayar</th>
                  <td className="pt-2 text-right">{rp(sum.paid)}</td>
                </tr>
                <tr className="border-t border-line">
                  <th scope="row" className="pt-3 text-left font-medium">Sisa tagihan</th>
                  <td className="pt-3 text-right font-serif text-2xl">{rp(sum.remaining)}</td>
                </tr>
              </tfoot>
            </table>
            <p className="mt-4 inline-flex rounded-full bg-sand/50 px-3 py-1 text-[12.5px] font-medium text-ink">
              Status: {STATE_LABEL[sum.state]}
            </p>
          </section>

          {shown.length > 0 && (
            <section className="border-t border-line px-6 py-7 sm:px-10">
              <h2 className="font-serif text-lg">Riwayat pembayaran</h2>
              <ul className="mt-3 divide-y divide-line/70 text-sm">
                {shown.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                    <span>
                      {KIND[p.kind] || "Pembayaran"} · {METHOD[p.method] || p.method}
                      <span className="block text-[12.5px] text-stone">
                        {p.paidAt ? longDate(p.paidAt) : longDate(p.created_at)} · {STATUS[p.status] || p.status}
                      </span>
                    </span>
                    <span className={p.status === "lunas" ? "font-medium" : "text-stone line-through decoration-stone/40"}>
                      {rp(p.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="grid gap-6 border-t border-line bg-ivory/60 px-6 py-7 sm:grid-cols-2 sm:px-10 print:bg-white">
            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone">Transfer ke</h2>
              {cfg.bankAccount ? (
                <div className="mt-2 text-sm">
                  <p className="font-medium">{cfg.bankName}</p>
                  <p className="font-mono text-base tracking-wide">{cfg.bankAccount}</p>
                  <p className="text-stone">a.n. {cfg.bankHolder}</p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-stone">Nomor rekening dikirim admin lewat WhatsApp.</p>
              )}
              <p className="mt-3 text-[12.5px] leading-relaxed text-stone">
                Cantumkan nomor invoice {no} di berita transfer, lalu kirim bukti transfer ke WhatsApp admin.
              </p>
            </div>
            <div className="text-sm leading-relaxed text-stone">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone">Ketentuan</h2>
              <p className="mt-2">
                Tanggal acara dikunci setelah DP {sum.dpPercent}% diterima. Pelunasan paling lambat sebelum hari acara.
              </p>
              {cfg.note && <p className="mt-2 whitespace-pre-line">{cfg.note}</p>}
            </div>
          </section>
        </article>
        <p className="mt-6 text-center text-[12px] text-stone print:hidden">
          Tautan invoice ini bersifat pribadi. Jangan dibagikan ke orang lain.
        </p>
      </div>
    </div>
  );
}
