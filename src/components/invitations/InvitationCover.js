"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Emblem, Corner } from "./motifs";

/**
 * Opening screen of an invitation. The variant follows the invitation package:
 *  - Premium   -> "card"     : the cover slides up
 *  - Eksklusif -> "gate"     : two carved doors open
 *  - Luxury    -> "envelope" : a sealed envelope opens and the card rises
 */
export default function InvitationCover({ variant, design, data, guest, onOpen, previewOnly }) {
  if (variant === "envelope") return <EnvelopeCover design={design} data={data} guest={guest} onOpen={onOpen} previewOnly={previewOnly} />;
  if (variant === "gate") return <GateCover design={design} data={data} guest={guest} onOpen={onOpen} previewOnly={previewOnly} />;
  return <CardCover design={design} data={data} guest={guest} onOpen={onOpen} previewOnly={previewOnly} />;
}

function GuestBlock({ guest, compact }) {
  return (
    <div className={compact ? "mt-5" : "mt-8"}>
      <p className="text-[11px] uppercase tracking-[0.25em] t-muted">Kepada Yth. Bapak/Ibu/Saudara/i</p>
      <p className={`mt-2 font-heading t-ink ${compact ? "text-lg" : "text-xl"} leading-snug`}>{guest}</p>
      <p className="mt-1 text-xs t-muted">di tempat</p>
    </div>
  );
}

function OpenButton({ onClick, previewOnly, label = "Buka Undangan" }) {
  if (previewOnly) {
    return <p className="mt-8 text-[11px] uppercase tracking-[0.3em] t-muted">Pratinjau sampul</p>;
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-8 inline-flex h-12 items-center justify-center rounded-full px-8 text-[12px] font-semibold uppercase tracking-[0.22em] shadow-lg transition-transform active:scale-[0.97] bg-accent t-on-accent"
    >
      {label}
    </button>
  );
}

function CoverText({ design, data, guest, onOpen, previewOnly, compact }) {
  const modern = design.style === "modern";
  return (
    <div className="relative z-10 flex flex-col items-center px-8 text-center">
      <Emblem motif={design.motif} initials={data.initials} className={compact ? "h-16 w-28" : "h-24 w-40"} />
      <p className="mt-5 text-[11px] uppercase tracking-[0.35em] t-muted">{modern ? "The Wedding of" : "Undangan Pernikahan"}</p>
      <h1 className={`font-script t-accent leading-[1.05] mt-3 ${compact ? "text-[42px]" : "text-[54px] sm:text-[60px]"}`}>
        {data.groomNick}
        <span className="block font-heading text-[0.45em] t-ink my-1">&amp;</span>
        {data.brideNick}
      </h1>
      <p className="mt-4 font-heading text-[13px] uppercase tracking-[0.3em] t-ink">{data.dateLabel}</p>
      <GuestBlock guest={guest} compact={compact} />
      <OpenButton onClick={onOpen} previewOnly={previewOnly} />
    </div>
  );
}

/* ---------------------------------------------------------------- Premium */

function CardCover({ design, data, guest, onOpen, previewOnly }) {
  return (
    <motion.div
      initial={{ y: 0 }}
      exit={{ y: "-100%", transition: { duration: 1.1, ease: [0.76, 0, 0.24, 1] } }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-page"
    >
      <div className="absolute inset-0 pattern-layer" />
      <div className="absolute inset-4 rounded-[28px] border border-accent-soft" />
      <Corner type={design.corner} className="absolute left-5 top-5 h-24 w-24" />
      <Corner type={design.corner} className="absolute right-5 top-5 h-24 w-24 -scale-x-100" />
      <Corner type={design.corner} className="absolute bottom-5 left-5 h-24 w-24 -scale-y-100" />
      <Corner type={design.corner} className="absolute bottom-5 right-5 h-24 w-24 -scale-100" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }}>
        <CoverText design={design} data={data} guest={guest} onOpen={onOpen} previewOnly={previewOnly} />
      </motion.div>
    </motion.div>
  );
}

/* -------------------------------------------------------------- Eksklusif */

function GateCover({ design, data, guest, onOpen, previewOnly }) {
  const [opening, setOpening] = useState(false);
  const open = () => {
    setOpening(true);
    setTimeout(onOpen, 1400);
  };
  const door = (side) => (
    <motion.div
      animate={{ x: opening ? (side === "left" ? "-100%" : "100%") : 0 }}
      transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
      className={`absolute top-0 ${side === "left" ? "left-0" : "right-0"} h-full w-1/2 overflow-hidden bg-page`}
      style={{ boxShadow: side === "left" ? "inset -1px 0 0 var(--accent)" : "inset 1px 0 0 var(--accent)" }}
    >
      <div className="absolute inset-0 pattern-layer" />
      <div className={`absolute inset-y-6 ${side === "left" ? "left-6 right-3" : "right-6 left-3"} rounded-t-[999px] border border-accent-soft`} />
      <div className={`absolute inset-y-10 ${side === "left" ? "left-10 right-6" : "right-10 left-6"} rounded-t-[999px] border border-accent-faint`} />
      <div
        className={`absolute top-1/2 ${side === "left" ? "right-2" : "left-2"} h-14 w-2 -translate-y-1/2 rounded-full bg-accent`}
      />
    </motion.div>
  );
  return (
    <motion.div exit={{ opacity: 0, transition: { duration: 0.6 } }} className="fixed inset-0 z-50 overflow-hidden bg-page">
      {door("left")}
      {door("right")}
      <motion.div
        animate={{ opacity: opening ? 0 : 1, scale: opening ? 0.96 : 1 }}
        transition={{ duration: 0.6 }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <div className="relative mx-6 w-full max-w-[360px] rounded-t-[999px] rounded-b-[28px] border border-accent-soft bg-surface-glass px-2 pb-10 pt-14 shadow-2xl">
          <CoverText design={design} data={data} guest={guest} onOpen={open} previewOnly={previewOnly} compact />
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ----------------------------------------------------------------- Luxury */

// Deterministic positions (no Math.random) so server and client render the same markup.
const MOTES = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: (i * 0.9) % 7,
  duration: 9 + ((i * 5) % 6),
  size: 2 + (i % 3),
}));
const PETALS = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 53 + 7) % 100,
  delay: (i % 6) * 0.12,
  duration: 2.6 + ((i * 7) % 10) / 10,
  drift: ((i * 29) % 60) - 30,
  spin: 160 + ((i * 41) % 200),
  size: 9 + (i % 4) * 3,
}));

const LUXURY_CSS = `
@keyframes jd-mote { 0% { transform: translateY(0); opacity: 0 } 15% { opacity: .9 } 85% { opacity: .6 } 100% { transform: translateY(-105vh); opacity: 0 } }
@keyframes jd-sheen { 0% { transform: translateX(-130%) skewX(-18deg) } 55%, 100% { transform: translateX(230%) skewX(-18deg) } }
@keyframes jd-halo { 0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: .55 } 50% { transform: translate(-50%, -50%) scale(1.22); opacity: 0 } }
@keyframes jd-petal { 0% { transform: translate(0, -10vh) rotate(0); opacity: 0 } 10% { opacity: 1 } 100% { transform: translate(var(--drift), 110vh) rotate(var(--spin)); opacity: .2 } }
@media (prefers-reduced-motion: reduce) { .jd-motion { animation: none !important; display: none } }
`;

/**
 * The most elaborate opening, reserved for Luxury: drifting light, a sheen across a
 * sealed envelope, a wax seal that breaks in two, the letter rising, then petals.
 */
function EnvelopeCover({ design, data, guest, onOpen, previewOnly }) {
  const [step, setStep] = useState(0);
  const open = () => {
    setStep(1); // seal breaks, flap opens
    setTimeout(() => setStep(2), 650); // letter rises
    setTimeout(() => setStep(3), 1500); // petals
    setTimeout(onOpen, 2900);
  };
  return (
    <motion.div
      exit={{ opacity: 0, scale: 1.05, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-page"
    >
      <style>{LUXURY_CSS}</style>
      <div className="absolute inset-0 pattern-layer" />
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 45%, rgb(var(--accent-rgb) / 0.16), transparent 62%)" }}
      />
      <div className="absolute inset-4 rounded-[28px] border border-accent-soft" />
      <div className="absolute inset-[22px] rounded-[24px] border border-accent-faint" />

      {/* slow rising motes of light */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="jd-motion absolute bottom-[-10px] rounded-full bg-accent"
            style={{
              left: `${m.left}%`,
              width: m.size,
              height: m.size,
              boxShadow: "0 0 8px rgb(var(--accent-rgb) / 0.8)",
              animation: `jd-mote ${m.duration}s linear ${m.delay}s infinite`,
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: step ? 0 : 1, y: step ? -24 : 0 }}
        transition={{ duration: step ? 0.5 : 1.1, delay: step ? 0 : 0.15 }}
        className="relative z-10 mb-10 text-center"
      >
        <Emblem motif={design.motif} initials={data.initials} className="mx-auto h-16 w-28" />
        <p className="mt-3 text-[11px] uppercase tracking-[0.35em] t-muted">Undangan Pernikahan</p>
        <p className="mt-2 font-script text-[46px] leading-none t-accent">
          {data.groomNick} <span className="font-heading text-2xl t-ink">&amp;</span> {data.brideNick}
        </p>
        <p className="mt-3 font-heading text-[12px] uppercase tracking-[0.32em] t-ink">{data.dateLabel}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 h-[230px] w-[330px]"
        style={{ perspective: 1000 }}
      >
        {/* letter */}
        <motion.div
          animate={{ y: step >= 2 ? -160 : 0, opacity: step ? 1 : 0, scale: step >= 3 ? 1.04 : 1 }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          className="absolute inset-x-4 bottom-3 top-3 z-10 flex flex-col items-center justify-center rounded-lg border border-accent-soft bg-surface px-4 text-center shadow-xl"
        >
          <Corner type={design.corner} className="absolute left-1 top-1 h-10 w-10 opacity-70" />
          <Corner type={design.corner} className="absolute right-1 top-1 h-10 w-10 -scale-x-100 opacity-70" />
          <p className="text-[10px] uppercase tracking-[0.3em] t-muted">Kepada Yth.</p>
          <p className="mt-2 font-heading text-lg t-ink">{guest}</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.3em] t-accent">{data.dateLabel}</p>
        </motion.div>
        {/* envelope body with a slow sheen */}
        <div className="absolute inset-0 overflow-hidden rounded-xl envelope-body shadow-2xl">
          <span
            className="jd-motion absolute inset-y-0 left-0 w-1/3"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)",
              animation: "jd-sheen 5.5s ease-in-out 1.2s infinite",
            }}
          />
        </div>
        <div className="absolute inset-0 z-20 rounded-xl envelope-body" style={{ clipPath: "polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)" }}>
          <div className="absolute inset-0 pattern-layer opacity-70" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.12))" }} />
          <div className="absolute inset-x-6 bottom-4 h-px bg-accent opacity-40" />
        </div>
        <motion.div
          animate={{ rotateX: step ? 180 : 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="absolute inset-x-0 top-0 z-30 h-[56%] origin-top envelope-flap"
          style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", backfaceVisibility: "hidden" }}
        />

        {/* wax seal: soft halo while waiting, breaks into two halves when tapped */}
        {!step && (
          <span
            className="jd-motion pointer-events-none absolute left-1/2 top-[52%] z-40 h-[68px] w-[68px] rounded-full border border-accent"
            style={{ animation: "jd-halo 2.6s ease-out infinite" }}
            aria-hidden="true"
          />
        )}
        <button
          type="button"
          onClick={previewOnly || step ? undefined : open}
          className="absolute left-1/2 top-[52%] z-40 h-[68px] w-[68px] -translate-x-1/2 -translate-y-1/2"
          aria-label="Buka undangan"
        >
          {[0, 1].map((half) => (
            <motion.span
              key={half}
              animate={
                step
                  ? { x: half ? 26 : -26, y: 18, rotate: half ? 24 : -24, opacity: 0 }
                  : { x: 0, y: 0, rotate: 0, opacity: 1 }
              }
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="absolute inset-0 flex items-center justify-center rounded-full bg-accent shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
              style={{ clipPath: half ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)" }}
            >
              <span className="absolute inset-[5px] rounded-full border border-white/40" />
              <span className="font-heading text-xl tracking-wider t-on-accent">{data.initials}</span>
            </motion.span>
          ))}
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: step ? 0 : 1 }}
        transition={{ duration: step ? 0.4 : 1, delay: step ? 0 : 0.7 }}
        className="relative z-10 mt-10 px-8 text-center"
      >
        <GuestBlock guest={guest} compact />
        <p className="mt-6 text-[11px] uppercase tracking-[0.3em] t-muted">
          {previewOnly ? "Pratinjau sampul" : "Ketuk segel untuk membuka"}
        </p>
      </motion.div>

      {/* petals once the letter is out */}
      {step >= 3 && (
        <div className="pointer-events-none absolute inset-0 z-50" aria-hidden="true">
          {PETALS.map((p, i) => (
            <span
              key={i}
              className="jd-motion absolute top-0 bg-accent"
              style={{
                left: `${p.left}%`,
                width: p.size,
                height: p.size * 0.7,
                borderRadius: "0 100% 0 100%",
                opacity: 0,
                "--drift": `${p.drift}vw`,
                "--spin": `${p.spin}deg`,
                animation: `jd-petal ${p.duration}s ease-in ${p.delay}s forwards`,
              }}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}
