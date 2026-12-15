import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FeedbackHost } from "@/components/ui/feedback";

export const metadata = {
  title: "Portal Klien",
  robots: { index: false, follow: false },
};

export default function ClientPortalLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-ivory font-sans text-ink">
      <header className="bg-navy text-white">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="relative h-9 w-9 overflow-hidden rounded-lg">
              <Image src="/logo-3d.png" alt="" fill sizes="36px" className="object-cover" />
            </span>
            <span className="leading-tight">
              <span className="block font-serif text-[17px]">JD Music</span>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-brass">Portal klien</span>
            </span>
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-8">{children}</main>
      <FeedbackHost />
    </div>
  );
}
