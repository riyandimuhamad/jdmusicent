import { Container, Eyebrow, SampleBadge } from "@/components/site/ui";
import { ABOUT } from "@/data/site-content";

const PRINCIPLES = [
  {
    title: "Musisi tetap dengan jam terbang panjang",
    body: "Personel kami bermain bersama setiap pekan. Hasilnya, transisi antarlagu rapi dan band cepat membaca suasana ruangan.",
  },
  {
    title: "Aransemen yang dibuat untuk Anda",
    body: "Lagu untuk prosesi, dansa pertama, atau lagu keluarga diaransemen ulang sesuai formasi yang Anda pilih, bukan sekadar dimainkan dari daftar.",
  },
  {
    title: "Tata suara kami kelola sendiri",
    body: "Sound system dan operator datang bersama band, sehingga vokal tetap jelas dan volume nyaman untuk tamu yang sedang bercakap.",
  },
];

export default function AboutSection({ about = ABOUT }) {
  return (
    <section id="tentang" className="relative scroll-mt-16 bg-ivory py-20 text-ink sm:py-28">
      <SampleBadge show={about.sample} />
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5" data-reveal>
          <Eyebrow>Tentang kami</Eyebrow>
          <h2 className="mt-4 font-serif text-[32px] font-medium leading-[1.15] sm:text-[42px]">
            Band pernikahan yang bekerja seperti tim produksi.
          </h2>
          <p className="mt-6 text-[16px] leading-relaxed text-stone">
            {about.body ||
              `JD Music Entertainment berdiri di ${about.city} pada ${about.founded}. Sejak awal, kami berkoordinasi langsung dengan wedding organizer: jadwal tampil, tata letak panggung, kebutuhan listrik, hingga lagu untuk setiap momen. Pada hari acara, Anda tidak perlu memikirkan musik sama sekali.`}
          </p>
        </div>

        <ol className="lg:col-span-7 lg:pt-2">
          {PRINCIPLES.map((p, i) => (
            <li key={p.title} data-reveal style={{ "--reveal-i": i + 1 }} className="grid grid-cols-[52px_1fr] gap-4 border-t border-line py-7 first:border-t-0 first:pt-0 sm:grid-cols-[72px_1fr]">
              <span className="font-serif text-[28px] leading-none text-brass-deep sm:text-[34px]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-serif text-[21px] font-medium leading-snug">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-stone">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
