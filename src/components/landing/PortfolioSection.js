import { Container, Eyebrow, SampleBadge } from "@/components/site/ui";
import { PORTFOLIO } from "@/data/site-content";

export default function PortfolioSection({ portfolio = PORTFOLIO }) {
  if (portfolio.visible === false || !portfolio.items?.length) return null;

  return (
    <section id="portofolio" className="relative scroll-mt-16 bg-ivory py-20 text-ink sm:py-28">
      <SampleBadge show={portfolio.sample} />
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
            {portfolio.items.map((w, i) => (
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
