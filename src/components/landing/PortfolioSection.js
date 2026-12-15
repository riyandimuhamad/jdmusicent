import { Container, Eyebrow } from "@/components/site/ui";

const WORK = [
  { type: "Pernikahan", place: "Ballroom hotel, Bandung", setup: "Grand Band, 7 musisi, tata cahaya panggung" },
  { type: "Gala korporat", place: "Malam penghargaan tahunan, Jakarta", setup: "Full Band dan sesi akustik" },
  { type: "Pernikahan", place: "Taman terbuka, Lembang", setup: "Acoustic, 4 musisi" },
  { type: "Konser intim", place: "Gedung pertunjukan, Bandung", setup: "Full Band dengan aransemen orkestral" },
  { type: "Jamuan makan malam", place: "Restoran privat, Bandung", setup: "Kuartet jazz" },
  { type: "Pernikahan adat", place: "Gedung pertemuan, Cimahi", setup: "Grand Band dengan medley lagu daerah" },
];

export default function PortfolioSection() {
  return (
    <section id="portofolio" className="scroll-mt-16 bg-ivory py-20 text-ink sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4" data-reveal>
          <Eyebrow>Portofolio</Eyebrow>
          <h2 className="mt-4 font-serif text-[32px] font-medium leading-[1.15] sm:text-[42px]">
            Ballroom, taman, hingga panggung korporat.
          </h2>
          <p className="mt-6 text-[16px] leading-relaxed text-stone">
            Sebagian acara yang kami iringi. Dokumentasi lengkap dan video penampilan kami kirimkan saat konsultasi.
          </p>
        </div>
        <div className="lg:col-span-8">
          <ul className="divide-y divide-line border-y border-line">
            {WORK.map((w, i) => (
              <li key={i} data-reveal style={{ "--reveal-i": i }} className="group grid gap-1 py-5 sm:grid-cols-[150px_1fr_1fr] sm:gap-6">
                <span className="text-[12.5px] font-medium uppercase tracking-[0.12em] text-brass-deep sm:pt-1">{w.type}</span>
                <span className="font-serif text-[19px] leading-snug transition-transform duration-300 group-hover:translate-x-1">{w.place}</span>
                <span className="text-[14.5px] text-stone sm:pt-0.5">{w.setup}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
