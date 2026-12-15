import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import InvitationTheme from "@/components/invitations/InvitationTheme";
import { buildInvitation } from "@/components/invitations/invitation-data";
import { ADMIN_COOKIE, verifyToken } from "@/lib/auth-token";
import { isExpired, publicInvitation } from "@/server/clients";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";

const ADMIN_WA = process.env.NEXT_PUBLIC_ADMIN_WA || "6285147746761";

async function loadClient(slug) {
  if (typeof slug !== "string" || !slug || slug.length > 80) return null;
  return db().getClient(slug);
}

async function isAdminSession() {
  const jar = await cookies();
  const payload = await verifyToken(jar.get(ADMIN_COOKIE)?.value, "admin");
  if (!payload?.sub) return false;
  return Boolean(await db().findAdmin(payload.sub));
}

export async function generateMetadata({ params }) {
  const { clientSlug } = await params;
  const client = await loadClient(clientSlug);

  if (!client || client.status !== "Aktif" || isExpired(client)) {
    return {
      title: "Undangan Pernikahan",
      robots: { index: false, follow: false },
    };
  }

  const inv = buildInvitation(publicInvitation(client), client.religion || "islam");
  const title = `Undangan Pernikahan ${inv.groomNick} & ${inv.brideNick}`;
  const venue = inv.resepsi?.venue || inv.akad?.venue;
  const description = [
    `Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i pada pernikahan ${inv.groom} & ${inv.bride}.`,
    inv.dateLabel,
    venue,
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "id_ID",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function ClientInvitationPage({ params }) {
  const { clientSlug } = await params;
  const client = await loadClient(clientSlug);
  const expired = Boolean(client && isExpired(client));
  const isAdmin = client && (client.status !== "Aktif" || expired) ? await isAdminSession() : false;

  if (!client || (client.status === "Nonaktif" && !isAdmin)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory p-8 text-center text-ink">
        <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-brass-deep">
          Undangan tidak ditemukan
        </p>
        <h1 className="mt-4 max-w-md font-serif text-[30px] font-medium leading-tight">
          Tautan ini belum aktif atau masa tayangnya telah berakhir.
        </h1>
        <p className="mt-4 max-w-md text-[15px] text-stone">
          Periksa kembali tautan dari pengirim undangan. Alamat yang dibuka:{" "}
          <span className="text-ink">/invite-wedding/{clientSlug}</span>
        </p>
        <Link
          href="/undangan"
          className="mt-8 rounded-full bg-navy px-6 py-3 text-[14px] font-medium text-white transition-colors hover:bg-navy-soft"
        >
          Lihat katalog undangan
        </Link>
      </div>
    );
  }

  if (client.status === "Diarsipkan" && !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory p-8 text-center text-ink">
        <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-brass-deep">
          Akses ditangguhkan
        </p>
        <h1 className="mt-4 max-w-md font-serif text-[30px] font-medium leading-tight">
          Undangan digital ini sedang tidak dapat diakses sementara.
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-stone">
          Silakan hubungi tim JD Music Entertainment untuk konfirmasi pengaktifan kembali undangan Anda.
        </p>
        <a
          href={`https://wa.me/${ADMIN_WA}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 rounded-full bg-navy px-6 py-3 text-[14px] font-medium text-white transition-colors hover:bg-navy-soft"
        >
          Hubungi Admin JD Music
        </a>
      </div>
    );
  }

  if (expired && !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory p-8 text-center text-ink">
        <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-brass-deep">Masa aktif berakhir</p>
        <h1 className="mt-4 max-w-md font-serif text-[30px] font-medium leading-tight">
          Terima kasih telah menjadi bagian dari hari bahagia kami.
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-stone">
          Undangan digital ini sudah tidak ditayangkan. Pemilik undangan dapat menghubungi tim JD Music untuk
          memperpanjang masa aktif.
        </p>
        <a
          href={`https://wa.me/${ADMIN_WA}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 rounded-full bg-navy px-6 py-3 text-[14px] font-medium text-white transition-colors hover:bg-navy-soft"
        >
          Hubungi JD Music
        </a>
      </div>
    );
  }

  const safeData = publicInvitation({ ...client, status: "Aktif" });

  return (
    <>
      {isAdmin && (client.status !== "Aktif" || expired) && (
        <div className="fixed inset-x-0 top-0 z-[60] bg-[#FDF7E7] px-4 py-2 text-center text-[12.5px] font-medium text-[#7A5917] shadow-sm">
          Mode pratinjau admin ·{" "}
          {expired ? (
            <>Masa aktif berakhir {client.activeUntil} (tidak tayang untuk publik)</>
          ) : (
            <>Status undangan saat ini: <strong>{client.status}</strong> (belum tayang untuk publik)</>
          )}
        </div>
      )}
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-ivory text-stone">
            <p className="text-[14px]">Menyiapkan undangan…</p>
          </div>
        }
      >
        <InvitationTheme injectedClientData={safeData} />
      </Suspense>
    </>
  );
}
