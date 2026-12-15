import { Container, Eyebrow, SampleBadge } from "@/components/site/ui";
import { TESTIMONIALS } from "@/data/site-content";

export default function TestimonialsSection({ testimonials = TESTIMONIALS }) {
  if (testimonials.visible === false) return null;
  const featured = testimonials.featured || TESTIMONIALS.featured;
  const more = Array.isArray(testimonials.more) ? testimonials.more : TESTIMONIALS.more;

  return (
    <section className="relative overflow-hidden bg-white py-20 text-ink sm:py-28">
      <SampleBadge show={testimonials.sample} />
      <span
        aria-hidden
        className="pointer-events-none absolute -top-10 right-[6%] select-none font-serif text-[260px] leading-none text-brass/10 sm:text-[360px]"
      >
        “
      </span>
      <Container>
        <Eyebrow>Kata klien</Eyebrow>
        <figure className="relative mt-8 max-w-4xl" data-reveal>
          <blockquote className="font-serif text-[26px] font-normal leading-[1.35] sm:text-[34px]">
            “{featured.quote}”
          </blockquote>
          <figcaption className="mt-6 text-[14.5px]">
            <span className="font-medium">{featured.name}</span>
            {featured.meta && <span className="text-stone"> · {featured.meta}</span>}
          </figcaption>
        </figure>

        {more.length > 0 && (
          <div className="mt-16 grid gap-10 border-t border-line pt-10 md:grid-cols-2 md:gap-16">
            {more.map((t, i) => (
              <figure key={`${t.name}-${i}`} data-reveal style={{ "--reveal-i": i }}>
                <blockquote className="text-[16px] leading-relaxed text-ink/85">“{t.quote}”</blockquote>
                <figcaption className="mt-4 text-[14px]">
                  <span className="font-medium">{t.name}</span>
                  {t.meta && <span className="text-stone"> · {t.meta}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
