"use client";

import { useEffect } from "react";
import Link from "next/link";
import { reportError } from "@/lib/report-error";

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    reportError(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center bg-ivory px-5 py-24 text-ink">
      <div className="mx-auto max-w-xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass-deep">Terjadi kendala</p>
        <h1 className="mt-4 font-serif text-[32px] font-medium leading-tight sm:text-[40px]">Maaf, halaman ini gagal dimuat.</h1>
        <p className="mt-4 text-[15.5px] leading-relaxed text-stone">
          Tim kami sudah menerima laporan otomatis. Coba muat ulang, atau kembali ke beranda.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={() => reset()} className="rounded-full bg-navy px-6 py-3 text-[14.5px] font-medium text-white hover:bg-navy-soft">
            Coba lagi
          </button>
          <Link href="/" className="rounded-full border border-ink/20 px-6 py-3 text-[14.5px] font-medium text-ink hover:border-ink/40">
            Ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
