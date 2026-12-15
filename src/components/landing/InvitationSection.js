import Link from "next/link";
import themesData from "@/data/themes.json";
import ThemeThumbnail from "@/components/invitations/ThemeThumbnail";
import { Container, Eyebrow } from "@/components/site/ui";

const SHOWCASE = [
  { id: "lokal-sunda-priangan", tilt: "-rotate-6 translate-y-6" },
  { id: "nasional-royal-navy-gold", tilt: "z-10 -translate-y-2" },
  { id: "int-japanese-zen", tilt: "rotate-6 translate-y-6" },
];

const POINTS = [
  "Konfirmasi kehadiran (RSVP) dan buku ucapan tamu",
  "Nama tamu otomatis di sampul undangan",
  "Lokasi, hitung mundur, galeri, dan amplop digital",
  "Lebih hemat saat dipesan bersama paket live music",
];

export default function InvitationSection() {
  return (
    <section className="overflow-hidden bg-navy-soft py-20 text-white sm:py-28">
      <Container className="grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5" data-reveal>
          <Eyebrow tone="light">Undangan digital</Eyebrow>
          <h2 className="mt-4 font-serif text-[32px] font-medium leading-[1.15] sm:text-[42px]">
            {themesData.length} desain undangan, dari Aceh sampai Kyoto.
          </h2>
          <p className="mt-6 text-[16px] leading-relaxed text-slate-300">
            Setiap desain memakai ornamen, warna, dan tipografi dari budayanya masing-masing: siger Sunda,
            gunungan Jawa, rumah gadang Minang, tongkonan Toraja, kapal pinisi, hingga gaya modern dan mancanegara.
          </p>
          <ul className="mt-8 space-y-3 border-t border-white/10 pt-6">
            {POINTS.map((p) => (
              <li key={p} className="flex gap-3 text-[14.5px] text-slate-200">
                <span aria-hidden className="mt-[9px] h-px w-4 shrink-0 bg-brass" />
                {p}
              </li>
            ))}
          </ul>
          <Link
            href="/undangan"
            className="mt-10 inline-flex items-center justify-center rounded-full bg-brass px-7 py-3.5 text-[14.5px] font-medium text-navy transition-colors hover:bg-[#c9a35b]"
          >
            Lihat katalog undangan
          </Link>
        </div>

        <div className="lg:col-span-7">
          <div className="relative mx-auto flex max-w-[560px] items-start justify-center gap-0 py-6" data-reveal="fade">
            {SHOWCASE.map((s, i) => (
              <Link
                key={s.id}
                href={`/demo/${s.id}?to=Tamu+Undangan`}
                className={`block w-[38%] shrink-0 transition-transform duration-300 hover:-translate-y-1 ${s.tilt} ${i > 0 ? "-ml-[7%]" : ""}`}
                aria-label="Buka contoh undangan"
              >
                <div className="jd-float" style={{ "--float-delay": `${i * -2.3}s` }}>
                  <ThemeThumbnail
                    themeId={s.id}
                    className="aspect-[9/16] rounded-xl shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/10"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
