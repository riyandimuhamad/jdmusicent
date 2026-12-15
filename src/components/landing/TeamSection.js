import { Container, Eyebrow, SampleBadge } from "@/components/site/ui";
import { TEAM } from "@/data/site-content";

function initials(name) {
  return String(name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

export default function TeamSection({ team = TEAM }) {
  if (team.visible === false || !team.members?.length) return null;

  return (
    <section id="tim" className="relative scroll-mt-16 bg-white py-20 text-ink sm:py-28">
      <SampleBadge show={team.sample} />
      <Container>
        <div className="grid gap-6 lg:grid-cols-12" data-reveal>
          <div className="lg:col-span-6">
            <Eyebrow>Tim musisi</Eyebrow>
            <h2 className="mt-4 font-serif text-[32px] font-medium leading-[1.15] sm:text-[42px]">
              Orang-orang yang akan berdiri di panggung Anda.
            </h2>
          </div>
          <p className="text-[16px] leading-relaxed text-stone lg:col-span-5 lg:col-start-8 lg:self-end">
            Formasi tetap, bukan pemain pengganti yang baru bertemu di hari acara. Susunan personel menyesuaikan
            paket yang Anda pilih.
          </p>
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {team.members.map((m, i) => (
            <li key={`${m.name}-${i}`} data-reveal style={{ "--reveal-i": i % 3 }} className="group flex gap-5">
              <span
                aria-hidden
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ivory font-serif text-[19px] text-brass-deep ring-1 ring-line transition-[box-shadow,background-color] duration-300 group-hover:bg-white group-hover:ring-brass/60"
              >
                {initials(m.name)}
              </span>
              <div>
                <h3 className="font-serif text-[20px] font-medium leading-tight">{m.name}</h3>
                {m.role && <p className="mt-1 text-[13px] text-brass-deep">{m.role}</p>}
                {m.body && <p className="mt-3 text-[14.5px] leading-relaxed text-stone">{m.body}</p>}
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
