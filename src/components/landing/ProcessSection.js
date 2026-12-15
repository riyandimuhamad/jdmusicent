import { Container, Eyebrow } from "@/components/site/ui";

export default function ProcessSection({ dpPercent = 30 }) {
  const steps = [
    {
      title: "Konsultasi",
      body: "Ceritakan tanggal, lokasi, dan suasana yang Anda bayangkan. Kami cek ketersediaan dan menyarankan formasi.",
    },
    {
      title: "Konfirmasi",
      body: `Pilih paket dan lakukan DP ${dpPercent}%. Tanggal Anda kami kunci sejak pembayaran diterima.`,
    },
    {
      title: "Technical meeting",
      body: "Paling lambat H-14 kami menyusun setlist, rundown, dan kebutuhan teknis bersama Anda dan WO.",
    },
    {
      title: "Hari acara",
      body: "Tim datang lebih awal untuk soundcheck. Anda cukup menikmati acara.",
    },
  ];

  return (
    <section className="bg-ivory py-20 text-ink sm:py-28">
      <Container>
        <div className="max-w-2xl" data-reveal>
          <Eyebrow>Cara kerja</Eyebrow>
          <h2 className="mt-4 font-serif text-[32px] font-medium leading-[1.15] sm:text-[42px]">
            Dari pesan pertama sampai lagu penutup.
          </h2>
        </div>
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} data-reveal data-reveal-line style={{ "--reveal-i": i }} className="border-t border-ink/15 pt-6">
              <span className="text-[12px] font-medium tabular-nums text-brass-deep">Langkah {i + 1}</span>
              <h3 className="mt-3 font-serif text-[22px] font-medium">{s.title}</h3>
              <p className="mt-3 text-[14.5px] leading-relaxed text-stone">{s.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
