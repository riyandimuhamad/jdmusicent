import Link from "next/link";
import { Container, SampleBadge } from "@/components/site/ui";
import { FACTS } from "@/data/site-content";

const RUN_OF_SHOW = [
  { time: "18.30", title: "Kedatangan tamu", note: "Instrumental akustik, volume rendah" },
  { time: "19.00", title: "Prosesi masuk", note: "Wedding entrance dengan lagu pilihan Anda" },
  { time: "19.15", title: "Makan malam", note: "Pop dan jazz standar, tempo pelan" },
  { time: "20.00", title: "Salam dan foto", note: "Lagu permintaan keluarga dan tamu" },
  { time: "20.45", title: "Penutup", note: "Satu lagu terakhir untuk pengantin" },
];

export default function HeroSection({ facts = FACTS, city = "Bandung" }) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div
        aria-hidden
        className="jd-drift pointer-events-none absolute -inset-[8%]"
        style={{
          background:
            "radial-gradient(900px 500px at 85% 10%, rgba(184,146,74,0.14), transparent 60%), radial-gradient(700px 400px at 0% 100%, rgba(20,32,54,0.9), transparent 70%)",
        }}
      />
      <Container className="relative grid gap-14 pb-20 pt-32 sm:pt-40 lg:grid-cols-12 lg:gap-10 lg:pb-28">
        <div className="lg:col-span-7">
          <p className="jd-rise text-[12px] font-medium uppercase tracking-[0.22em] text-brass">
            Live music untuk pernikahan &amp; acara
          </p>
          <h1
            className="jd-rise mt-6 font-serif text-[40px] font-medium leading-[1.08] tracking-[-0.01em] sm:text-[56px] lg:text-[64px]"
            style={{ "--rise-i": 1 }}
          >
            Musik yang menjaga suasana, dari prosesi sampai lagu terakhir.
          </h1>
          <p className="jd-rise mt-6 max-w-xl text-[16px] leading-relaxed text-slate-300 sm:text-[17px]" style={{ "--rise-i": 2 }}>
            Band dan vokalis profesional untuk pernikahan, gala, dan acara korporat di {city} dan sekitarnya.
            Setlist disusun bersama Anda dan dimainkan langsung, tanpa playback.
          </p>
          <div className="jd-rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ "--rise-i": 3 }}>
            <Link
              href="/pricelist"
              className="inline-flex items-center justify-center rounded-full bg-brass px-7 py-3.5 text-[14.5px] font-medium text-navy transition-colors hover:bg-[#c9a35b]"
            >
              Lihat paket dan harga
            </Link>
            <Link
              href="/booking"
              className="inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-3.5 text-[14.5px] font-medium text-white transition-colors hover:border-white/50 hover:bg-white/5"
            >
              Cek ketersediaan tanggal
            </Link>
          </div>

          {facts.visible !== false && facts.items?.length > 0 && (
            <div className="jd-rise relative mt-14 max-w-xl" style={{ "--rise-i": 4 }}>
              <SampleBadge show={facts.sample} className="-top-3" />
              <dl className="grid grid-cols-3 border-t border-white/10 pt-6">
                {facts.items.map((f, idx) => (
                  <div key={`${f.label}-${idx}`} className="pr-4">
                    <dt className="sr-only">{f.label}</dt>
                    <dd className="font-serif text-[22px] text-white sm:text-[26px]">{f.value}</dd>
                    <dd className="mt-1 text-[12.5px] text-slate-400">{f.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        <div className="jd-rise lg:col-span-5 lg:pl-6" style={{ "--rise-i": 3 }}>
          <figure className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] backdrop-blur sm:p-8">
            <figcaption className="flex items-baseline justify-between border-b border-white/10 pb-4">
              <span className="flex items-center gap-2.5 font-serif text-[19px]">
                <span aria-hidden className="jd-eq flex h-3.5 items-end gap-[3px]">
                  <span className="h-full w-[3px] rounded-full bg-brass" />
                  <span className="h-full w-[3px] rounded-full bg-brass" />
                  <span className="h-full w-[3px] rounded-full bg-brass" />
                </span>
                Contoh susunan musik resepsi
              </span>
              <span className="text-[12px] text-slate-400">2 jam 15 menit</span>
            </figcaption>
            <ol className="divide-y divide-white/[0.07]">
              {RUN_OF_SHOW.map((r, i) => (
                <li
                  key={r.time}
                  className="jd-rise group grid grid-cols-[56px_1fr] gap-3 py-4"
                  style={{ "--rise-i": 4 + i * 0.6 }}
                >
                  <span className="pt-0.5 font-mono text-[13px] tabular-nums text-brass">{r.time}</span>
                  <span>
                    <span className="block text-[15px] text-white transition-colors group-hover:text-brass">{r.title}</span>
                    <span className="mt-0.5 block text-[13px] text-slate-400">{r.note}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-2 border-t border-white/10 pt-4 text-[12.5px] leading-relaxed text-slate-400">
              Disusun ulang bersama Anda dan WO saat technical meeting, dua minggu sebelum acara.
            </p>
          </figure>
        </div>
      </Container>
    </section>
  );
}
