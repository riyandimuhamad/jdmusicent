"use client";

import { useId } from "react";

/** Form primitives for the public booking pages (light, ivory surfaces). */

const INPUT =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-stone/60 outline-none transition-colors focus:border-brass focus:ring-2 focus:ring-brass/20 autofill:shadow-[inset_0_0_0_40px_#fff]! autofill:[-webkit-text-fill-color:#0E1726]!";

export function FormSection({ step, title, description, children }) {
  return (
    <section className="border-t border-line pt-8 first:border-t-0 first:pt-0">
      <div className="mb-6">
        {step && <p className="text-[12px] font-medium text-brass-deep">Langkah {step}</p>}
        <h2 className="mt-1 font-serif text-[22px] font-medium text-ink">{title}</h2>
        {description && <p className="mt-1.5 text-[14px] leading-relaxed text-stone">{description}</p>}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function Field({ label, hint, error, required, children, className = "" }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13.5px] font-medium text-ink">
        {label}
        {required ? <span className="text-brass-deep"> *</span> : <span className="font-normal text-stone"> (opsional)</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error) || undefined, "aria-describedby": error || hint ? `${id}-msg` : undefined })}
      {(error || hint) && (
        <p id={`${id}-msg`} className={`mt-1.5 text-[13px] ${error ? "text-[#B3261E]" : "text-stone"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function TextInput({ error, className = "", ...props }) {
  return <input {...props} className={`${INPUT} ${error ? "border-[#B3261E]" : "border-line"} ${className}`} />;
}

export function SelectInput({ error, className = "", children, ...props }) {
  return (
    <select {...props} className={`${INPUT} ${error ? "border-[#B3261E]" : "border-line"} ${className}`}>
      {children}
    </select>
  );
}

export function TextArea({ className = "", ...props }) {
  return <textarea {...props} className={`${INPUT} resize-y border-line ${className}`} />;
}

export function SummaryRow({ label, value, muted }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5 text-[14px]">
      <span className="text-stone">{label}</span>
      <span className={`text-right ${muted ? "text-stone" : "text-ink"}`}>{value}</span>
    </div>
  );
}

export function WhatsAppDialog({ open, url, onClose, onHome, title = "Satu langkah lagi" }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="wa-title">
      <button type="button" aria-label="Tutup" onClick={onClose} className="absolute inset-0 bg-navy/70 backdrop-blur-[2px]" />
      <div className="relative w-full max-w-md rounded-2xl bg-white p-8 text-ink shadow-2xl">
        <h2 id="wa-title" className="font-serif text-[26px] font-medium">{title}</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-stone">
          Data Anda sudah kami rangkum menjadi pesan WhatsApp. Pesan belum terkirim: buka WhatsApp, lalu tekan
          <span className="font-medium text-ink"> Kirim</span> agar admin menerimanya.
        </p>
        <div className="mt-7 flex flex-col gap-2.5">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#1F7A4D] px-6 py-3 text-center text-[14.5px] font-medium text-white hover:bg-[#19663F]"
          >
            Buka WhatsApp
          </a>
          <button
            type="button"
            onClick={onHome}
            className="rounded-full border border-ink/15 px-6 py-3 text-[14.5px] font-medium text-ink hover:border-ink/35"
          >
            Kembali ke beranda
          </button>
        </div>
      </div>
    </div>
  );
}

export const WA_REGEX = /^(08|62|\+62)[0-9]{8,13}$/;
export const ADMIN_WA = process.env.NEXT_PUBLIC_ADMIN_WA || "6285147746761";
