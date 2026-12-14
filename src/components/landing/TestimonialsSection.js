import { Container, Eyebrow } from "@/components/site/ui";

const FEATURED = {
  quote:
    "Dari konsultasi pertama sampai hari acara, koordinasinya lancar. Lagu permintaan kami diaransemen ulang dan terdengar sangat personal. Banyak tamu yang menanyakan nama band-nya.",
  name: "Anisa & Randy",
  meta: "Resepsi pernikahan, Bandung",
};

const MORE = [
  {
    quote:
      "Sebagai EO, saya sangat selektif soal vendor musik. JD Music selalu tepat waktu, rider teknisnya masuk akal, dan personelnya kooperatif di lapangan.",
    name: "Budi Santoso",
    meta: "Wedding organizer",
  },
  {
    quote:
      "Kami ambil paket band sekaligus undangan digital. Mengisi datanya mudah, desainnya rapi, dan totalnya lebih hemat dibanding memesan terpisah.",
    name: "Siti & Adam",
    meta: "Pernikahan intimate, Bandung",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="bg-white py-20 text-ink sm:py-28">
      <Container>
        <Eyebrow>Kata klien</Eyebrow>
        <figure className="mt-8 max-w-4xl">
          <blockquote className="font-serif text-[26px] font-normal leading-[1.35] sm:text-[34px]">
            “{FEATURED.quote}”
          </blockquote>
          <figcaption className="mt-6 text-[14.5px]">
            <span className="font-medium">{FEATURED.name}</span>
            <span className="text-stone"> · {FEATURED.meta}</span>
          </figcaption>
        </figure>

        <div className="mt-16 grid gap-10 border-t border-line pt-10 md:grid-cols-2 md:gap-16">
          {MORE.map((t) => (
            <figure key={t.name}>
              <blockquote className="text-[16px] leading-relaxed text-ink/85">“{t.quote}”</blockquote>
              <figcaption className="mt-4 text-[14px]">
                <span className="font-medium">{t.name}</span>
                <span className="text-stone"> · {t.meta}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
