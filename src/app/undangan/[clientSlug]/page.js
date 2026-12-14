"use client";

import Link from "next/link";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DefaultTheme from "@/components/invitations/DefaultTheme";
import { mockDb } from "@/lib/supabase";

export default function ClientInvitationRouter() {
  const params = useParams();
  const clientSlug = params.clientSlug;

  const [clientData, setClientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchClient() {
      const data = await mockDb.getClient(clientSlug);
      if (data) {
        setClientData(data);
      } else {
        setError(true);
      }
      setLoading(false);
    }
    
    fetchClient();
  }, [clientSlug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-stone">
        <p className="text-[14px]">Menyiapkan undangan…</p>
      </div>
    );
  }

  if (error || !clientData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory p-8 text-center text-ink">
        <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-brass-deep">Undangan tidak ditemukan</p>
        <h1 className="mt-4 max-w-md font-serif text-[30px] font-medium leading-tight">
          Tautan ini tidak aktif atau masa tayangnya telah berakhir.
        </h1>
        <p className="mt-4 max-w-md text-[15px] text-stone">
          Periksa kembali tautan dari pengirim undangan. Alamat yang dibuka: <span className="text-ink">/{clientSlug}</span>
        </p>
        <Link href="/undangan" className="mt-8 rounded-full bg-navy px-6 py-3 text-[14px] font-medium text-white">
          Lihat katalog undangan
        </Link>
      </div>
    );
  }

  // Render the Smart Template with the real client data injected!
  return <DefaultTheme injectedClientData={clientData} injectedThemeId={clientData.themeId} />;
}
