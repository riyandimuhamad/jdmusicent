import Link from "next/link";
import { Container } from "@/components/site/ui";

const WA = process.env.NEXT_PUBLIC_ADMIN_WA || "6285147746761";

export default function ClosingCTA({ whatsapp = WA }) {
  return (
    <section className="relative overflow-hidden bg-navy py-20 text-white sm:py-24">
      <div
        aria-hidden
        className="jd-drift pointer-events-none absolute -inset-[8%]"
        style={{ background: "radial-gradient(600px 300px at 90% 100%, rgba(184,146,74,0.16), transparent 65%)" }}
      />
      <Container className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl" data-reveal>
          <h2 className="font-serif text-[32px] font-medium leading-[1.15] sm:text-[42px]">
            Akhir pekan di musim pernikahan cepat terisi.
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-slate-300">
            Cek tanggal Anda sekarang. Konsultasi dan penyusunan setlist tidak dikenai biaya.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/booking"
            className="inline-flex items-center justify-center rounded-full bg-brass px-7 py-3.5 text-[14.5px] font-medium text-navy transition-colors hover:bg-[#c9a35b]"
          >
            Cek ketersediaan
          </Link>
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-3.5 text-[14.5px] font-medium text-white transition-colors hover:border-white/50 hover:bg-white/5"
          >
            Tanya lewat WhatsApp
          </a>
        </div>
      </Container>
    </section>
  );
}
