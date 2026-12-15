import Link from "next/link";
import { Container, PageHeader } from "@/components/site/ui";
import { normalizeSiteContent } from "@/data/site-content";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi dan pelindungan data pribadi klien serta tamu undangan di JD Music Entertainment sesuai UU No. 27 Tahun 2022 (UU PDP).",
};

const SECTIONS = [
  {
    title: "1. Ruang lingkup",
    body: [
      "Kebijakan privasi ini menjelaskan cara JD Music Entertainment mengumpulkan, menyimpan, menggunakan, dan menghapus data pribadi pada layanan pemesanan live music, pembuatan undangan digital pernikahan, portal pasangan pengantin, serta buku tamu (RSVP dan ucapan).",
      "Pemrosesan data pribadi dilakukan mengikuti ketentuan Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP).",
    ],
  },
  {
    title: "2. Data pribadi yang dikumpulkan",
    body: [
      "Pemesan paket live music: nama lengkap, nomor WhatsApp, tanggal acara, nama dan alamat venue, pilihan paket, serta catatan kebutuhan acara.",
      "Pasangan pengantin (undangan digital & portal klien): nama lengkap dan nama panggilan mempelai, nama orang tua, jadwal dan lokasi akad/pemberkatan serta resepsi, foto mempelai dan galeri acara, referensi musik latar, serta nomor rekening atau alamat pengiriman hadiah (amplop digital) apabila pasangan memilih menampilkannya.",
      "Tamu undangan: nama yang ditulis saat mengisi konfirmasi kehadiran (RSVP) dan isi ucapan/doa pada halaman undangan.",
      "Pembayaran: nominal, tanggal, cara bayar, dan status setiap pembayaran DP atau pelunasan. Bila Anda membayar online, prosesnya ditangani Midtrans (penyedia pembayaran berizin Bank Indonesia); kami tidak menerima atau menyimpan nomor kartu maupun data rekening Anda.",
      "Statistik kunjungan: halaman yang dibuka, situs asal, dan jenis perangkat (ponsel, tablet, atau komputer). Kami tidak memakai cookie pelacak atau layanan analitik pihak ketiga. Untuk menghitung pengunjung unik, alamat IP dan jenis browser diubah menjadi kode acak yang berganti setiap hari, lalu dibuang; alamat IP tidak disimpan. Bila browser Anda mengirim sinyal Do Not Track atau Global Privacy Control, kunjungan tidak dicatat sama sekali.",
      "Catatan error teknis: pesan kesalahan, halaman tempat error terjadi (tanpa parameter tautan), dan waktunya, agar gangguan bisa segera diperbaiki.",
    ],
  },
  {
    title: "3. Tujuan penggunaan data",
    body: [
      "Memeriksa ketersediaan jadwal penampilan live music, menyusun penawaran resmi, dan berkoordinasi dengan klien melalui WhatsApp.",
      "Menayangkan halaman undangan pernikahan digital sesuai data dan tema yang disetujui pasangan pengantin.",
      "Menampilkan rekap kehadiran dan ucapan tamu kepada pasangan pengantin melalui portal klien yang dilindungi PIN.",
      "Kami tidak menjual, menyewakan, atau membagikan data pribadi klien maupun tamu undangan kepada pihak ketiga untuk kepentingan iklan atau pemasaran.",
      "Agar pesanan cepat ditanggapi, ringkasan booking dan pesanan undangan (nama pemesan atau mempelai, nomor WhatsApp, tanggal, venue, dan paket) dikirim sebagai pesan WhatsApp ke nomor admin JD Music Entertainment melalui layanan gerbang pesan WhatsApp. Ringkasan ini hanya diterima tim kami.",
      "Data disimpan dan diproses oleh penyedia infrastruktur yang kami gunakan (hosting situs, database, dan penyimpanan berkas) semata-mata untuk menjalankan layanan ini.",
    ],
  },
  {
    title: "4. Pengamanan dan privasi undangan",
    body: [
      "Setiap halaman undangan klien dilengkapi penanda noindex agar tidak diindeks oleh mesin pencari publik.",
      "Akses ke database hanya dilakukan dari sisi server. Portal pasangan pengantin dilindungi PIN 6 digit yang diverifikasi di server menggunakan sesi terenkripsi (httpOnly cookie) serta pembatasan percobaan login.",
      "Nomor PIN portal dan tautan folder internal tidak pernah dikirimkan ke perangkat tamu yang membuka undangan.",
      "Unggahan foto melalui portal klien dibatasi maksimal 2 MB per berkas dan diperiksa tipe berkasnya (JPG, PNG, atau WebP). Buku tamu dilindungi pembatasan frekuensi pengiriman dan filter kata kasar/tautan spam.",
    ],
  },
  {
    title: "5. Masa simpan dan penghapusan data",
    body: [
      "Statistik kunjungan dihapus otomatis setelah sekitar 13 bulan. Database dicadangkan otomatis setiap hari ke penyimpanan privat dan hanya cadangan terbaru yang disimpan.",
      "Data undangan digital disimpan selama masa tayang yang disepakati dengan pasangan pengantin agar tautan, galeri, dan rekap ucapan tetap dapat diakses.",
      "Setelah acara selesai, pasangan pengantin dapat meminta pengunduhan rekap daftar tamu (CSV), penonaktifan tautan undangan, atau penghapusan permanen seluruh data mempelai, foto galeri, informasi rekening amplop digital, dan ucapan tamu dari sistem kami.",
    ],
  },
  {
    title: "6. Hak subjek data dan kontak",
    body: [
      "Sesuai UU PDP, Anda berhak meminta informasi, perbaikan, pembaruan, pembatasan penayangan, maupun penghapusan data pribadi Anda yang tersimpan di sistem kami.",
      "Untuk mengajukan permintaan terkait data pribadi, hubungi tim JD Music Entertainment melalui WhatsApp atau surel resmi di bawah. Permintaan penghapusan atau perubahan data klien akan diverifikasi terlebih dahulu kepada pemesan terdaftar.",
    ],
  },
];

export default async function PrivacyPolicyPage() {
  let s = {};
  try {
    s = await db().getSettings();
  } catch {
    s = {};
  }
  const { contact } = normalizeSiteContent(s.content);

  return (
    <div className="bg-ivory text-ink">
      <PageHeader eyebrow="Pelindungan data pribadi" title="Kebijakan Privasi">
        Komitmen JD Music Entertainment dalam menjaga kerahasiaan data klien, pasangan pengantin, dan tamu undangan.
      </PageHeader>

      <Container className="py-12 sm:py-16">
        <div className="max-w-3xl space-y-10 rounded-2xl border border-line bg-white p-6 sm:p-10">
          <p className="text-[13.5px] text-stone">Terakhir diperbarui: 15 Desember 2026</p>

          {SECTIONS.map((sec) => (
            <section key={sec.title} className="space-y-3">
              <h2 className="font-serif text-[21px] font-medium text-ink">{sec.title}</h2>
              {sec.body.map((paragraph, i) => (
                <p key={i} className="text-[15px] leading-relaxed text-stone">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

          <div className="rounded-xl border border-line bg-ivory p-5 text-[14.5px] leading-relaxed text-stone">
            <p className="font-medium text-ink">Kontak Pengelola Data — JD Music Entertainment</p>
            <p className="mt-1">
              WhatsApp:{" "}
              <a
                href={`https://wa.me/${contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline underline-offset-4"
              >
                {contact.whatsappLabel || `+${contact.whatsapp}`}
              </a>{" "}
              · Surel:{" "}
              <a href={`mailto:${contact.email}`} className="text-ink underline underline-offset-4">
                {contact.email}
              </a>
            </p>
            <p className="mt-3">
              <Link href="/" className="text-[13.5px] text-brass-deep underline underline-offset-4">
                Kembali ke beranda
              </Link>
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}
