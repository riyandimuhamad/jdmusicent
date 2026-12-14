import Link from "next/link";
import { Container } from "@/components/site/ui";

const RUN_OF_SHOW = [
  { time: "18.30", title: "Kedatangan tamu", note: "Instrumental akustik, volume rendah" },
  { time: "19.00", title: "Prosesi masuk", note: "Wedding entrance dengan lagu pilihan Anda" },
  { time: "19.15", title: "Makan malam", note: "Pop dan jazz standar, tempo pelan" },
  { time: "20.00", title: "Salam dan foto", note: "Lagu permintaan keluarga dan tamu" },
  { time: "20.45", title: "Penutup", note: "Satu lagu terakhir untuk pengantin" },
];

const FACTS = [
  { value: "Sejak 2017", label: "Berbasis di Bandung" },
  { value: "500+", label: "Acara dimainkan" },
  { value: "3–7", label: "Musisi per formasi" },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(900px 500px at 85% 10%, rgba(184,146,74,0.14), transparent 60%), radial-gradient(700px 400px at 0% 100%, rgba(20,32,54,0.9), transparent 70%)",
        }}
      />
      <Container className="relative grid gap-14 pb-20 pt-32 sm:pt-40 lg:grid-cols-12 lg:gap-10 lg:pb-28">
        <div className="lg:col-span-7">
          <p className="text-[12px] font-medium uppercase tracking-[0.22em] text-brass">
            Live music untuk pernikahan &amp; acara
          </p>
          <h1 className="mt-6 font-serif text-[40px] font-medium leading-[1.08] tracking-[-0.01em] sm:text-[56px] lg:text-[64px]">
            Musik yang menjaga suasana, dari prosesi sampai lagu terakhir.
          </h1>
          <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-slate-300 sm:text-[17px]">
            Band dan vokalis profesional untuk pernikahan, gala, dan acara korporat di Bandung dan sekitarnya.
            Setlist disusun bersama Anda dan dimainkan langsung, tanpa playback.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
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

          <dl className="mt-14 grid max-w-xl grid-cols-3 border-t border-white/10 pt-6">
            {FACTS.map((f) => (
              <div key={f.label} className="pr-4">
                <dt className="sr-only">{f.label}</dt>
                <dd className="font-serif text-[22px] text-white sm:text-[26px]">{f.value}</dd>
                <dd className="mt-1 text-[12.5px] text-slate-400">{f.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-5 lg:pl-6">
          <figure className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] backdrop-blur sm:p-8">
            <figcaption className="flex items-baseline justify-between border-b border-white/10 pb-4">
              <span className="font-serif text-[19px]">Contoh susunan musik resepsi</span>
              <span className="text-[12px] text-slate-400">2 jam 15 menit</span>
            </figcaption>
            <ol className="divide-y divide-white/[0.07]">
              {RUN_OF_SHOW.map((r) => (
                <li key={r.time} className="grid grid-cols-[56px_1fr] gap-3 py-4">
                  <span className="pt-0.5 font-mono text-[13px] tabular-nums text-brass">{r.time}</span>
                  <span>
                    <span className="block text-[15px] text-white">{r.title}</span>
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
