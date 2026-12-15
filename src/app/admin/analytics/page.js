"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, RefreshCw, Table2 } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const RANGES = [7, 30, 90];
const nf = (n) => Number(n || 0).toLocaleString("id-ID");
const shortDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
const longDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
const DEVICE = { mobile: "Ponsel", desktop: "Komputer", tablet: "Tablet" };
const PAGE = {
  "/": "Beranda",
  "/booking": "Booking live music",
  "/undangan": "Katalog undangan",
  "/undangan/booking": "Pesan undangan",
  "/pricelist": "Pricelist",
  "/privasi": "Kebijakan privasi",
  "/invite-wedding/[undangan klien]": "Undangan klien",
};

/** Largest "nice" axis value ≥ max: 1, 2, 5 × 10^n. */
function niceMax(max) {
  if (max <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= max);
}

function Delta({ now, before }) {
  if (!before) return <span className="text-[12px] text-stone">belum ada pembanding</span>;
  const pct = Math.round(((now - before) / before) * 100);
  const up = pct >= 0;
  return (
    <span className={cn("text-[12px] font-medium", up ? "text-emerald-800" : "text-red-800")}>
      {up ? "▲" : "▼"} {Math.abs(pct)}% <span className="font-normal text-stone">vs periode sebelumnya</span>
    </span>
  );
}

function Stat({ label, value, now, before, hint }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <p className="text-[12.5px] font-medium text-stone">{label}</p>
      <p className="mt-1 font-serif text-[34px] leading-none text-ink">{value}</p>
      <div className="mt-2">{hint ? <span className="text-[12px] text-stone">{hint}</span> : <Delta now={now} before={before} />}</div>
    </div>
  );
}

/** Single-series column chart: one hue, ≤24px columns with 4px rounded tops, recessive grid, hover tooltip. */
function DailyChart({ series, metric }) {
  const [hover, setHover] = useState(null);
  const values = series.map((d) => d[metric]);
  const top = niceMax(Math.max(0, ...values));
  const ticks = [top, top / 2, 0];
  const every = series.length > 31 ? 14 : series.length > 8 ? 5 : 1;
  const h = hover != null ? series[hover] : null;

  return (
    <div className="relative">
      <div className="flex">
        <div className="relative h-56 w-10 shrink-0 text-right text-[11px] text-stone" aria-hidden="true">
          {ticks.map((t, i) => (
            <span key={i} className="absolute right-2 -translate-y-1/2" style={{ top: `${(i / 2) * 100}%` }}>
              {nf(t)}
            </span>
          ))}
        </div>
        <div className="relative h-56 flex-1" onMouseLeave={() => setHover(null)}>
          {ticks.map((_, i) => (
            <div key={i} className={cn("absolute inset-x-0 border-t", i === 2 ? "border-ink/30" : "border-line")} style={{ top: `${(i / 2) * 100}%` }} aria-hidden="true" />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {series.map((d, i) => (
              <div
                key={d.date}
                className="flex h-full flex-1 items-end justify-center"
                onMouseEnter={() => setHover(i)}
                aria-hidden="true"
              >
                <div
                  className={cn("w-full max-w-[24px] rounded-t-[4px] transition-colors", hover === i ? "bg-brass-deep" : "bg-navy")}
                  style={{ height: `${(d[metric] / top) * 100}%`, minHeight: d[metric] > 0 ? 2 : 0 }}
                />
              </div>
            ))}
          </div>
          {h && (
            <div
              className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-xl border border-line bg-white px-3 py-2 text-[12px] shadow-lg"
              style={{ left: `${((hover + 0.5) / series.length) * 100}%` }}
            >
              <p className="font-medium text-ink">{longDate(h.date)}</p>
              <p className="text-stone">
                {nf(h.visitors)} pengunjung · {nf(h.views)} kunjungan
              </p>
              {(h.bookings > 0 || h.orders > 0) && (
                <p className="text-stone">
                  {h.bookings} booking · {h.orders} pesanan undangan
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="ml-10 mt-2 flex text-[11px] text-stone" aria-hidden="true">
        {series.map((d, i) => (
          <span key={d.date} className="flex flex-1 justify-center overflow-visible whitespace-nowrap">
            {i % every === 0 ? shortDate(d.date) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Ranked horizontal bars: one hue, largest first, value at the bar end. */
function RankList({ title, rows, label = (k) => k, empty }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <h2 className="font-serif text-lg text-ink">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-stone">{empty}</p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {rows.map((r) => (
            <li key={r.key}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate text-ink" title={r.key}>{label(r.key)}</span>
                <span className="shrink-0 tabular-nums text-ink">{nf(r.count)}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-ivory" aria-hidden="true">
                <div className="h-2 rounded-full bg-navy" style={{ width: `${(r.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function AnalyticsPage() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [metric, setMetric] = useState("visitors");
  const [asTable, setAsTable] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    api.admin.analytics(days).then(
      (d) => alive && (setData(d), setError("")),
      (e) => alive && setError(e.message)
    );
    return () => {
      alive = false;
    };
  }, [days, tick]);

  const conv = useMemo(() => {
    if (!data?.totals.visitors) return "–";
    return `${((data.totals.bookings + data.totals.orders) / data.totals.visitors * 100).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-ink">Analitik</h1>
          <p className="mt-1 text-sm text-stone">Kunjungan situs publik tanpa cookie dan tanpa menyimpan alamat IP.</p>
        </div>
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Rentang waktu" className="inline-flex rounded-full border border-line bg-white p-1">
            {RANGES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setDays(r)}
                aria-pressed={days === r}
                className={cn("rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors", days === r ? "bg-navy text-white" : "text-ink hover:bg-ivory")}
              >
                {r} hari
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setTick((t) => t + 1)} className="rounded-full border border-line bg-white p-2 text-stone hover:text-ink" aria-label="Muat ulang data" title="Muat ulang data">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {!data && !error && <p className="text-sm text-stone">Memuat data…</p>}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Pengunjung (unik per hari)" value={nf(data.totals.visitors)} now={data.totals.visitors} before={data.previous.visitors} />
            <Stat label="Kunjungan halaman" value={nf(data.totals.views)} now={data.totals.views} before={data.previous.views} />
            <Stat
              label="Booking + pesanan undangan"
              value={nf(data.totals.bookings + data.totals.orders)}
              now={data.totals.bookings + data.totals.orders}
              before={data.previous.bookings + data.previous.orders}
            />
            <Stat label="Konversi" value={conv} hint={`${data.totals.bookings} booking · ${data.totals.orders} undangan · ${data.totals.rsvps} RSVP`} />
          </div>

          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-lg text-ink">
                {metric === "visitors" ? "Pengunjung" : "Kunjungan halaman"} per hari
              </h2>
              <div className="flex items-center gap-2">
                <div role="group" aria-label="Ukuran" className="inline-flex rounded-full border border-line p-1">
                  {[
                    ["visitors", "Pengunjung"],
                    ["views", "Kunjungan"],
                  ].map(([k, l]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setMetric(k)}
                      aria-pressed={metric === k}
                      className={cn("rounded-full px-3 py-1 text-[12.5px] font-medium", metric === k ? "bg-navy text-white" : "text-ink hover:bg-ivory")}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setAsTable((v) => !v)}
                  aria-pressed={asTable}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] font-medium text-ink hover:border-brass"
                >
                  {asTable ? <BarChart3 className="h-4 w-4" aria-hidden="true" /> : <Table2 className="h-4 w-4" aria-hidden="true" />}
                  {asTable ? "Grafik" : "Tabel"}
                </button>
              </div>
            </div>
            {asTable ? (
              <div className="max-h-80 overflow-auto">
                <table className="w-full text-sm">
                  <caption className="sr-only">Data harian</caption>
                  <thead className="sticky top-0 bg-white text-left text-[12px] text-stone">
                    <tr>
                      <th scope="col" className="py-2 font-medium">Tanggal</th>
                      <th scope="col" className="py-2 text-right font-medium">Pengunjung</th>
                      <th scope="col" className="py-2 text-right font-medium">Kunjungan</th>
                      <th scope="col" className="py-2 text-right font-medium">Booking</th>
                      <th scope="col" className="py-2 text-right font-medium">Undangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70 tabular-nums">
                    {[...data.series].reverse().map((d) => (
                      <tr key={d.date}>
                        <th scope="row" className="py-2 text-left font-normal text-ink">{longDate(d.date)}</th>
                        <td className="py-2 text-right">{nf(d.visitors)}</td>
                        <td className="py-2 text-right">{nf(d.views)}</td>
                        <td className="py-2 text-right">{d.bookings}</td>
                        <td className="py-2 text-right">{d.orders}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <DailyChart series={data.series} metric={metric} />
            )}
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            <RankList title="Halaman teratas" rows={data.pages} label={(k) => PAGE[k] || k} empty="Belum ada kunjungan." />
            <RankList title="Sumber kunjungan" rows={data.referrers} empty="Semua kunjungan datang langsung (tanpa tautan perujuk)." />
            <RankList title="Perangkat" rows={data.devices} label={(k) => DEVICE[k] || k} empty="Belum ada data." />
            <RankList title="Undangan paling sering dibuka" rows={data.invitations} empty="Belum ada undangan yang dibuka." />
          </div>
        </>
      )}
    </div>
  );
}
