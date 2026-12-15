import { Container, Eyebrow } from "@/components/site/ui";

const MEMBERS = [
  {
    name: "Julian Dewantara",
    role: "Founder, keyboard & music director",
    body: "Lulusan konservatori musik dengan lebih dari sepuluh tahun memimpin aransemen panggung. Ia yang menyusun setiap setlist JD Music.",
  },
  {
    name: "Giselle Amanda",
    role: "Vokalis utama",
    body: "Soprano dengan warna hangat. Paling sering dipercaya untuk ballad pop Indonesia dan jazz standar.",
  },
  {
    name: "Ronaldo Sirait",
    role: "Vokalis utama",
    body: "Bariton yang kuat dan bersih, nyaman membawakan slow rock, pop terkini, hingga lagu daerah.",
  },
  {
    name: "Fikri Pratama",
    role: "Saksofon & flute",
    body: "Mengisi melodi di sela vokal dan memimpin sesi instrumental saat tamu berdatangan.",
  },
  {
    name: "Rian Hidayat",
    role: "Gitar",
    body: "Dari petikan akustik yang lembut sampai solo elektrik untuk sesi dansa.",
  },
  {
    name: "Denny Wijaya",
    role: "Bass & sound engineer",
    body: "Menjaga ritme band sekaligus memastikan tata suara jernih di setiap sudut ruangan.",
  },
];

function initials(name) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

export default function TeamSection() {
  return (
    <section id="tim" className="scroll-mt-16 bg-white py-20 text-ink sm:py-28">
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
          {MEMBERS.map((m, i) => (
            <li key={m.name} data-reveal style={{ "--reveal-i": i % 3 }} className="group flex gap-5">
              <span
                aria-hidden
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ivory font-serif text-[19px] text-brass-deep ring-1 ring-line transition-[box-shadow,background-color] duration-300 group-hover:bg-white group-hover:ring-brass/60"
              >
                {initials(m.name)}
              </span>
              <div>
                <h3 className="font-serif text-[20px] font-medium leading-tight">{m.name}</h3>
                <p className="mt-1 text-[13px] text-brass-deep">{m.role}</p>
                <p className="mt-3 text-[14.5px] leading-relaxed text-stone">{m.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
