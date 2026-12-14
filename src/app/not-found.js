import { ButtonLink, Container, Eyebrow } from "@/components/site/ui";

export const metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center bg-navy pt-[60px] text-white">
      <Container className="py-24">
        <Eyebrow tone="light">404</Eyebrow>
        <h1 className="mt-4 max-w-xl font-serif text-[34px] font-medium leading-[1.15] sm:text-[44px]">
          Halaman yang Anda cari tidak ada.
        </h1>
        <p className="mt-5 max-w-lg text-[15.5px] leading-relaxed text-slate-300">
          Tautan mungkin sudah berubah atau salah ketik. Jika Anda membuka tautan undangan, periksa kembali alamat yang
          dikirimkan oleh mempelai.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <ButtonLink href="/">Kembali ke beranda</ButtonLink>
          <ButtonLink href="/undangan" variant="outlineLight">
            Lihat katalog undangan
          </ButtonLink>
        </div>
      </Container>
    </main>
  );
}
