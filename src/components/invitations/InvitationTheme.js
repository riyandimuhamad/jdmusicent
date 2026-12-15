"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  CalendarPlus,
  Check,
  Copy,
  Gift,
  Home,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Radio,
  Heart,
  Music2,
  Users,
  VolumeX,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import themesData from "@/data/themes.json";
import {
  getThemeDesign,
  fontHref,
  FAITH_COPY,
  REGIONAL_FAREWELL,
} from "@/data/theme-designs";
import { api } from "@/lib/api";
import {
  clientPackageId,
  getPackage,
  isFrameAllowedForPackage,
  isPackageId,
} from "@/data/invitation-packages";
import { getFrameShape } from "./FramePicker";
import { Emblem, Corner, Divider, patternImage } from "./motifs";
import InvitationCover from "./InvitationCover";
import {
  buildInvitation,
  calendarLink,
  mapLink,
  demoWishes,
} from "./invitation-data";

/* ------------------------------------------------------------------ Styles */

const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  const n = parseInt(
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h,
    16,
  );
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

function themeVars(design) {
  const p = design.palette;
  const strength = p.dark ? "22" : "1c";
  return {
    "--bg": p.bg,
    "--surface": p.surface,
    "--ink": p.ink,
    "--ink-rgb": hexToRgb(p.ink),
    "--accent": p.accent,
    "--accent-rgb": hexToRgb(p.accent),
    "--accent2": p.accent2,
    "--on-accent": p.onAccent,
    "--surface-rgb": hexToRgb(p.surface),
    "--envelope": p.dark
      ? p.surface
      : `color-mix(in srgb, ${p.accent} 26%, ${p.surface})`,
    "--pattern": patternImage(
      design.pattern,
      p.accent + strength,
      p.accent2 + strength,
    ),
    "--font-heading": `'${design.fonts.heading}', serif`,
    "--font-script": `'${design.fonts.script}', cursive`,
    "--font-body": `'${design.fonts.body}', sans-serif`,
  };
}

const CSS = `
.inv { background: var(--bg); color: var(--ink); font-family: var(--font-body); }
.inv .font-heading { font-family: var(--font-heading); font-weight: 500; }
.inv .font-script { font-family: var(--font-script); font-weight: 400; }
.inv .bg-page { background-color: var(--bg); }
.inv .bg-surface { background-color: var(--surface); }
.inv .bg-surface-glass { background-color: rgb(var(--surface-rgb) / 0.82); backdrop-filter: blur(6px); }
.inv .bg-accent { background-color: var(--accent); }
.inv .bg-accent-faint { background-color: rgb(var(--accent-rgb) / 0.08); }
.inv .t-ink { color: var(--ink); }
.inv .t-muted { color: rgb(var(--ink-rgb) / 0.8); } /* 0.8 keeps every theme at WCAG AA on its cards */
.inv .t-accent { color: var(--accent); }
.inv .t-on-accent { color: var(--on-accent); }
.inv .border-accent-soft { border-color: rgb(var(--accent-rgb) / 0.45); }
.inv .border-accent-faint { border-color: rgb(var(--accent-rgb) / 0.2); }
.inv .border-ink-faint { border-color: rgb(var(--ink-rgb) / 0.1); }
.inv .pattern-layer { background-image: var(--pattern); background-repeat: repeat; pointer-events: none; }
.inv .envelope-body { background-color: var(--envelope); border: 1px solid rgb(var(--accent-rgb) / 0.45); }
.inv .envelope-flap { background-color: var(--envelope); filter: brightness(1.06); }
.inv .field { width: 100%; border-radius: 14px; border: 1px solid rgb(var(--ink-rgb) / 0.15); background: rgb(var(--surface-rgb) / 0.9); color: var(--ink); padding: 12px 16px; font-size: 14px; outline: none; transition: border-color .2s, box-shadow .2s; }
.inv .field::placeholder { color: rgb(var(--ink-rgb) / 0.45); }
.inv .field:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgb(var(--accent-rgb) / 0.18); }
.inv .no-scrollbar::-webkit-scrollbar { display: none; }
.inv .no-scrollbar { scrollbar-width: none; }
`;

/* ----------------------------------------------------------- Small pieces */

const noopSubscribe = () => () => {};
/** true only in the browser, so time-based text never causes a hydration mismatch. */
const useMounted = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
};

function SectionTitle({ eyebrow, title, design }) {
  const modern = design.style === "modern";
  return (
    <motion.div
      {...reveal}
      className={modern ? "mb-10 text-left" : "mb-10 text-center"}
    >
      {eyebrow && (
        <p className="text-[11px] uppercase tracking-[0.32em] t-accent">
          {eyebrow}
        </p>
      )}
      <h2
        className={`mt-2 font-heading t-ink ${modern ? "text-[34px] leading-tight" : "text-[32px]"}`}
      >
        {title}
      </h2>
      {!modern && <Divider motif={design.motif} className="mt-4" />}
      {modern && <span className="mt-4 block h-px w-14 bg-accent" />}
    </motion.div>
  );
}

/** Image that disappears (leaving the themed placeholder) if it fails to load. */
function SafeImg({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  const mounted = useMounted();
  // Rendered only in the browser so a load error can never fire before React listens for it.
  if (!src || failed || !mounted) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

function Portrait({ src, name, frameId, design, tier = "simple", initial }) {
  const shape = getFrameShape(frameId, design.frame);
  const ratio = shape.aspectRatio || "3 / 4";
  const clipOnly = { ...shape, aspectRatio: undefined };

  const innerPhoto = (
    <div className="relative h-full w-full overflow-hidden bg-surface" style={clipOnly}>
      <div className="absolute inset-0 pattern-layer" />
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center font-script text-7xl t-accent"
      >
        {initial}
      </div>
      <SafeImg
        src={src}
        alt={name}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );

  // Paket Luxury: bingkai pusaka 3 lapis + mahkota emblem budaya tema + ukiran sudut + segel permata bawah.
  if (tier === "royal") {
    return (
      <div className="relative mx-auto w-[254px] pt-7 pb-4">
        {design.corner && design.corner !== "none" && (
          <>
            <Corner
              type={design.corner}
              className="pointer-events-none absolute left-0 top-4 h-14 w-14 opacity-75"
            />
            <Corner
              type={design.corner}
              className="pointer-events-none absolute right-0 top-4 h-14 w-14 -scale-x-100 opacity-75"
            />
            <Corner
              type={design.corner}
              className="pointer-events-none absolute bottom-1 left-0 h-14 w-14 -scale-y-100 opacity-75"
            />
            <Corner
              type={design.corner}
              className="pointer-events-none absolute bottom-1 right-0 h-14 w-14 -scale-100 opacity-75"
            />
          </>
        )}

        <div
          aria-hidden="true"
          className="relative z-10 mx-auto -mb-4 flex h-11 w-20 items-center justify-center rounded-full border border-accent-soft bg-surface shadow-sm"
        >
          <Emblem motif={design.motif} className="h-8 w-14" />
        </div>

        <div
          className="mx-auto w-[228px]"
          style={{
            ...shape,
            aspectRatio: ratio,
            background: "linear-gradient(145deg, var(--accent), var(--accent2), var(--accent))",
            padding: 3.5,
            filter: "drop-shadow(0 18px 28px rgba(0, 0, 0, 0.18))",
          }}
        >
          <div
            className="relative h-full w-full bg-surface"
            style={{ ...clipOnly, padding: 8 }}
          >
            <div className="absolute inset-0 pattern-layer opacity-50" style={clipOnly} />
            <div
              className="relative h-full w-full"
              style={{
                ...clipOnly,
                background: "var(--accent)",
                padding: 2.5,
              }}
            >
              {innerPhoto}
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="relative z-10 mx-auto -mt-4 flex h-9 w-9 items-center justify-center rounded-full bg-accent font-script text-lg shadow-sm t-on-accent"
        >
          {initial}
        </div>
      </div>
    );
  }

  // Paket Eksklusif: bingkai ganda (double passe-partout matting) + ornamen pembatas bawah.
  if (tier === "double") {
    return (
      <div className="relative mx-auto w-[230px]">
        <div
          className="mx-auto w-[218px]"
          style={{
            ...shape,
            aspectRatio: ratio,
            background: "var(--accent)",
            padding: 2.5,
            filter: "drop-shadow(0 14px 22px rgba(0, 0, 0, 0.13))",
          }}
        >
          <div className="h-full w-full bg-surface" style={{ ...clipOnly, padding: 6 }}>
            <div
              className="h-full w-full"
              style={{
                ...clipOnly,
                background: "color-mix(in srgb, var(--accent) 70%, var(--accent2))",
                padding: 2,
              }}
            >
              {innerPhoto}
            </div>
          </div>
        </div>
        <Divider motif={design.motif} className="mx-auto mt-2.5 h-5 w-28 opacity-85" />
      </div>
    );
  }

  // Paket Premium: bingkai tunggal bersih sesuai bentuk bawaan tema.
  return (
    <div
      className="mx-auto w-[204px]"
      style={{
        ...shape,
        aspectRatio: ratio,
        background: "var(--accent)",
        padding: 3,
      }}
    >
      {innerPhoto}
    </div>
  );
}

function useCountdown(target) {
  const mounted = useMounted();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!target || !mounted) return null;
  const diff = Math.max(0, target.getTime() - now);
  return {
    done: diff === 0,
    over: now - target.getTime() > 86400000,
    parts: [
      ["Hari", Math.floor(diff / 86400000)],
      ["Jam", Math.floor((diff / 3600000) % 24)],
      ["Menit", Math.floor((diff / 60000) % 60)],
      ["Detik", Math.floor((diff / 1000) % 60)],
    ],
  };
}

function timeAgo(iso) {
  if (!iso) return "";
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "baru saja";
  if (s < 3600) return `${Math.floor(s / 60)} menit lalu`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ----------------------------------------------------------------- Main */

export default function InvitationTheme({ injectedClientData }) {
  const params = useParams();
  const search = useSearchParams();
  const themeId = injectedClientData?.themeId || params.themeId;
  const theme = themesData.find((t) => t.id === themeId) || themesData[0];
  const design = getThemeDesign(theme.id);
  // The package decides the cover and the extras. Demos take it from ?paket= (default Luxury, the full set).
  const demoPackage = search.get("paket");
  const pkg = getPackage(
    injectedClientData
      ? clientPackageId(injectedClientData, themesData)
      : isPackageId(demoPackage)
        ? demoPackage
        : "luxury",
  );
  const coverVariant = pkg.cover;

  const faith = FAITH_COPY[injectedClientData?.religion]
    ? injectedClientData.religion
    : design.faith;
  const data = buildInvitation(injectedClientData || null, faith, pkg);
  const demoFrame = search.get("bingkai");
  const portraitFrame =
    !injectedClientData && demoFrame && isFrameAllowedForPackage(demoFrame, pkg.id)
      ? demoFrame
      : data.portraitFrame;
  // Eksklusif+ can send a guest a link for one session only (?sesi=akad or ?sesi=resepsi).
  const rawSession = search.get("sesi");
  const session = data.sessions && (rawSession === "akad" || rawSession === "resepsi") ? rawSession : null;
  const copy = FAITH_COPY[faith];
  const quote = data.quote || copy.quote;
  const farewell = REGIONAL_FAREWELL[theme.id] || copy.farewell;

  const rawGuest = search.get("to");
  const guest = rawGuest
    ? rawGuest.replace(/[+-]/g, " ").replace(/\s+/g, " ").trim()
    : "Tamu Undangan";
  const previewOnly = search.get("coverOnly") === "true";
  const clientId = injectedClientData?.id || null;

  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [musicFailed, setMusicFailed] = useState(false);
  const audioRef = useRef(null);
  const hasMusic = Boolean(data.music.url) && !musicFailed;

  const openInvitation = () => {
    setOpened(true);
    window.scrollTo(0, 0);
    const a = audioRef.current;
    if (a && data.music.url) {
      if (data.music.start) a.currentTime = data.music.start;
      a.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };
  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.play()
        .then(() => setPlaying(true))
        .catch(() => {});
    }
  };

  // Demo titles come from the route metadata; a client's page names the couple once their data has loaded.
  const pageTitle = data.demo ? null : `Undangan Pernikahan ${data.groomNick} & ${data.brideNick}`;
  useEffect(() => {
    if (pageTitle) document.title = pageTitle;
  }, [pageTitle]);

  // Shown inside the catalog preview iframe: Escape there should still close the dialog.
  useEffect(() => {
    if (window.parent === window) return;
    const onKey = (e) => {
      if (e.key === "Escape") window.parent.postMessage({ type: "jd-preview-close" }, window.location.origin);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = opened || previewOnly ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened, previewOnly]);

  return (
    <div className="inv relative min-h-screen w-full" style={themeVars(design)}>
      <link rel="stylesheet" href={fontHref(design)} precedence="default" />
      <style>{CSS}</style>

      <AnimatePresence>
        {!opened && (
          <InvitationCover
            key="cover"
            variant={coverVariant}
            design={design}
            data={data}
            guest={guest}
            onOpen={openInvitation}
            previewOnly={previewOnly}
          />
        )}
      </AnimatePresence>

      {!previewOnly && (
        <>
          {data.music.url && (
            <audio
              ref={audioRef}
              src={data.music.url}
              loop
              preload="none"
              onError={() => {
                setMusicFailed(true);
                setPlaying(false);
              }}
            />
          )}
          <DesktopPanel design={design} data={data} theme={theme} />
          <div className="relative lg:ml-auto lg:w-[460px] lg:shadow-[0_0_60px_rgba(0,0,0,0.18)] bg-page">
            <Hero
              design={design}
              data={data}
              eyebrow={
                design.style === "modern"
                  ? "The Wedding of"
                  : faith === "islam"
                    ? "Walimatul ‘Ursy"
                    : "Pernikahan"
              }
            />
            <Opening design={design} copy={copy} quote={quote} faith={faith} />
            <Couple design={design} data={data} portraitFrame={portraitFrame} />
            <Countdown design={design} data={data} />
            {data.story.length > 0 && <Story design={design} data={data} />}
            <Events design={design} data={data} copy={copy} session={session} />
            {data.video && <Video design={design} data={data} />}
            {data.gallery.length > 0 && <Gallery design={design} data={data} />}
            {(data.gifts.length > 0 || data.qris || data.giftAddress) && <Gifts design={design} data={data} />}
            <Wishes
              design={design}
              clientId={clientId}
              demo={data.demo}
              guest={rawGuest ? guest : ""}
            />
            <Closing
              design={design}
              data={data}
              copy={copy}
              farewell={farewell}
              theme={theme}
            />
          </div>
          {opened && (
            <BottomNav
              hasGallery={data.gallery.length > 0}
              hasGift={data.gifts.length > 0 || Boolean(data.qris || data.giftAddress)}
            />
          )}
          {opened && hasMusic && (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={playing ? "Jeda musik" : "Putar musik"}
              className="fixed right-4 top-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-accent-soft bg-surface-glass shadow-lg lg:right-6 lg:top-6"
            >
              {playing ? (
                <Music2 className="h-4 w-4 t-accent animate-[spin_5s_linear_infinite]" />
              ) : (
                <VolumeX className="h-4 w-4 t-accent" />
              )}
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* --------------------------------------------------------- Desktop panel */

function DesktopPanel({ design, data, theme }) {
  return (
    <aside
      className="fixed inset-y-0 left-0 right-[460px] hidden overflow-hidden lg:block"
      style={{ background: "var(--bg)" }}
    >
      <div className="absolute inset-0 pattern-layer opacity-90" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 30%, rgb(var(--ink-rgb) / 0.06) 100%)",
        }}
      />
      <Corner
        type={design.corner}
        className="absolute left-8 top-8 h-36 w-36"
      />
      <Corner
        type={design.corner}
        className="absolute bottom-8 right-8 h-36 w-36 -scale-100"
      />
      <div className="relative flex h-full flex-col items-center justify-center px-12 text-center">
        <Emblem
          motif={design.motif}
          initials={data.initials}
          className="h-32 w-56"
        />
        <p className="mt-8 text-xs uppercase tracking-[0.4em] t-muted">
          {design.style === "modern" ? "The Wedding of" : "Pernikahan"}
        </p>
        <h2 className="mt-4 font-script text-[88px] leading-none t-accent">
          {data.groomNick}{" "}
          <span className="font-heading text-5xl t-ink">&amp;</span>{" "}
          {data.brideNick}
        </h2>
        <p className="mt-6 font-heading text-base uppercase tracking-[0.35em] t-ink">
          {data.dateLabel}
        </p>
        {design.region && (
          <p className="mt-10 text-[11px] uppercase tracking-[0.3em] t-muted">
            Tema {theme.name} · {design.region}
          </p>
        )}
      </div>
    </aside>
  );
}

/* ---------------------------------------------------------------- Sections */

function Hero({ design, data, eyebrow }) {
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-8 py-20 text-center"
    >
      <div className="absolute inset-0 pattern-layer" />
      <Corner
        type={design.corner}
        className="absolute left-3 top-3 h-28 w-28"
      />
      <Corner
        type={design.corner}
        className="absolute right-3 top-3 h-28 w-28 -scale-x-100"
      />
      <Corner
        type={design.corner}
        className="absolute bottom-3 left-3 h-28 w-28 -scale-y-100"
      />
      <Corner
        type={design.corner}
        className="absolute bottom-3 right-3 h-28 w-28 -scale-100"
      />
      <motion.div {...reveal} className="relative">
        <Emblem
          motif={design.motif}
          initials={data.initials}
          className="mx-auto h-28 w-48"
        />
        <p className="mt-8 text-[11px] uppercase tracking-[0.4em] t-muted">
          {eyebrow}
        </p>
        <h1 className="mt-5 font-script text-[64px] leading-[1.02] t-accent">
          {data.groomNick}
          <span className="block font-heading text-3xl t-ink my-2">&amp;</span>
          {data.brideNick}
        </h1>
        <div className="mx-auto mt-8 inline-flex items-center gap-3 border-y border-accent-soft px-6 py-2.5">
          <span className="font-heading text-sm uppercase tracking-[0.3em] t-ink">
            {data.dateLabel}
          </span>
        </div>
      </motion.div>
    </section>
  );
}

function Opening({ design, copy, quote, faith }) {
  return (
    <section className="relative bg-surface px-8 py-20 text-center">
      <motion.div {...reveal}>
        <p className="font-heading text-xl t-ink">
          {design.salam && faith === design.faith && faith !== "islam"
            ? design.salam
            : copy.greeting}
        </p>
        {design.salam &&
          faith === "islam" &&
          !copy.greeting.startsWith(design.salam) && (
            <p className="mt-1 text-xs uppercase tracking-[0.3em] t-muted">
              {design.salam}
            </p>
          )}
        <p className="mx-auto mt-6 max-w-[340px] text-[15px] leading-relaxed t-muted">
          {copy.opening}
        </p>
      </motion.div>
      <motion.figure
        {...reveal}
        className="mx-auto mt-12 max-w-[360px] rounded-[24px] border border-accent-faint bg-accent-faint px-6 py-8"
      >
        <blockquote className="font-heading text-[17px] italic leading-relaxed t-ink">
          “{quote.text}”
        </blockquote>
        <figcaption className="mt-4 text-[11px] uppercase tracking-[0.3em] t-accent">
          {quote.source}
        </figcaption>
      </motion.figure>
    </section>
  );
}

function Couple({ design, data, portraitFrame }) {
  const person = (who) => {
    const isGroom = who === "groom";
    return (
      <motion.div {...reveal} className="text-center">
        <Portrait
          src={data.photos[who]}
          name={isGroom ? data.groom : data.bride}
          frameId={portraitFrame}
          design={design}
          tier={data.frameTier}
          initial={(isGroom ? data.groomNick : data.brideNick)[0]}
        />
        <h3 className="mt-7 font-script text-[44px] leading-tight t-accent">
          {isGroom ? data.groomNick : data.brideNick}
        </h3>
        <p className="mt-1 font-heading text-lg t-ink">
          {isGroom ? data.groom : data.bride}
        </p>
        <p className="mx-auto mt-3 max-w-[300px] text-sm leading-relaxed t-muted">
          {isGroom ? data.groomOrder : data.brideOrder} dari
          <br />
          <span className="t-ink">
            {isGroom ? data.parentsGroom : data.parentsBride}
          </span>
        </p>
      </motion.div>
    );
  };
  return (
    <section id="mempelai" className="relative overflow-hidden px-8 py-20">
      <div className="absolute inset-0 pattern-layer opacity-60" />
      <div className="relative">
        <SectionTitle
          eyebrow="Mempelai"
          title="Kedua Mempelai"
          design={design}
        />
        {person("groom")}
        <motion.div
          {...reveal}
          className="my-10 flex items-center justify-center gap-4"
        >
          <span className="h-px w-16 bg-accent opacity-40" />
          <span className="font-script text-5xl t-accent">&amp;</span>
          <span className="h-px w-16 bg-accent opacity-40" />
        </motion.div>
        {person("bride")}
      </div>
    </section>
  );
}

function Countdown({ design, data }) {
  const cd = useCountdown(data.mainDate);
  if (!cd) return null;
  return (
    <section className="relative bg-surface px-6 py-16 text-center">
      <motion.div {...reveal}>
        <p className="text-[11px] uppercase tracking-[0.32em] t-accent">
          {cd.over
            ? "Acara telah berlangsung"
            : cd.done
              ? "Hari bahagia telah tiba"
              : "Menuju hari bahagia"}
        </p>
        {cd.over ? (
          <p className="mx-auto mt-5 max-w-[320px] font-heading text-xl leading-relaxed t-ink">
            Terima kasih atas doa dan kehadiran Anda di hari bahagia kami.
          </p>
        ) : (
          <div className="mx-auto mt-7 grid max-w-[360px] grid-cols-4 gap-2.5">
            {cd.parts.map(([label, v]) => (
              <div
                key={label}
                className="rounded-2xl border border-accent-faint bg-page py-4"
              >
                <div
                  className="font-heading text-[28px] leading-none t-ink"
                  style={{ fontVariantNumeric: "lining-nums tabular-nums" }}
                >
                  {String(v).padStart(2, "0")}
                </div>
                <div className="mt-2 text-[10px] uppercase tracking-[0.2em] t-muted">
                  {label}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
}

function EventCard({ title, ev, design }) {
  const map = mapLink(ev);
  const cal = calendarLink(title, ev);
  return (
    <motion.article
      {...reveal}
      className="relative overflow-hidden rounded-[26px] border border-accent-faint bg-surface px-6 py-9 text-center shadow-[0_18px_40px_-28px_rgba(0,0,0,0.35)]"
    >
      <Corner
        type={design.corner}
        className="absolute left-0 top-0 h-16 w-16 opacity-70"
      />
      <Corner
        type={design.corner}
        className="absolute right-0 top-0 h-16 w-16 -scale-x-100 opacity-70"
      />
      <h3 className="font-heading text-[26px] t-accent">{title}</h3>
      <div className="mx-auto mt-5 h-px w-12 bg-accent opacity-40" />
      <p className="mt-5 font-heading text-lg t-ink">{ev.date}</p>
      <p className="mt-1 text-sm t-muted">{ev.time}</p>
      {ev.venue && <p className="mt-5 font-semibold t-ink">{ev.venue}</p>}
      {ev.address && (
        <p className="mx-auto mt-1 max-w-[280px] text-sm leading-relaxed t-muted">
          {ev.address}
        </p>
      )}
      <div className="mt-7 flex flex-wrap justify-center gap-2.5">
        {map && (
          <a
            href={map}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-xs font-semibold uppercase tracking-[0.15em] t-on-accent"
          >
            <MapPin className="h-3.5 w-3.5" /> Lihat lokasi
          </a>
        )}
        {cal && (
          <a
            href={cal}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-accent-soft px-5 text-xs font-semibold uppercase tracking-[0.15em] t-accent"
          >
            <CalendarPlus className="h-3.5 w-3.5" /> Simpan tanggal
          </a>
        )}
      </div>
    </motion.article>
  );
}

function Events({ design, data, copy, session }) {
  return (
    <section id="acara" className="relative overflow-hidden px-6 py-20">
      <div className="absolute inset-0 pattern-layer opacity-60" />
      <div className="relative">
        <SectionTitle
          eyebrow="Waktu & Tempat"
          title="Rangkaian Acara"
          design={design}
        />
        <div className="space-y-6">
          {session !== "resepsi" && <EventCard title={copy.ceremony} ev={data.akad} design={design} />}
          {session !== "akad" && <EventCard title="Resepsi" ev={data.resepsi} design={design} />}
        </div>
        {data.livestream && (
          <motion.div {...reveal} className="mt-8 text-center">
            <p className="mx-auto mb-4 max-w-[300px] text-sm leading-relaxed t-muted">
              Bagi keluarga dan sahabat yang berhalangan hadir, acara dapat disaksikan secara daring.
            </p>
            <a
              href={data.livestream.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-xs font-semibold uppercase tracking-[0.15em] t-on-accent"
            >
              <Radio className="h-4 w-4" /> {data.livestream.label}
            </a>
          </motion.div>
        )}
      </div>
    </section>
  );
}

function Story({ design, data }) {
  return (
    <section id="kisah" className="relative overflow-hidden px-6 py-20">
      <div className="relative">
        <SectionTitle eyebrow="Perjalanan Kami" title="Kisah Cinta" design={design} />
        <ol className="relative mx-auto max-w-[360px] border-l border-accent-soft pl-7">
          {data.story.map((item, i) => (
            <motion.li key={i} {...reveal} className="relative pb-9 last:pb-0">
              <span className="absolute -left-[37px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-accent-soft bg-page">
                <Heart className="h-2.5 w-2.5 t-accent" fill="currentColor" />
              </span>
              {item.date && (
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] t-accent">{item.date}</p>
              )}
              {item.title && <h3 className="mt-1 font-heading text-xl t-ink">{item.title}</h3>}
              {item.text && <p className="mt-2 text-sm leading-relaxed t-muted">{item.text}</p>}
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Video({ design, data }) {
  return (
    <section id="video" className="relative overflow-hidden px-6 py-16">
      <SectionTitle eyebrow="Momen Kami" title="Video Prewedding" design={design} />
      <motion.div
        {...reveal}
        className="overflow-hidden rounded-[22px] border border-accent-faint bg-surface shadow-[0_18px_40px_-28px_rgba(0,0,0,0.4)]"
      >
        <div className="relative aspect-video">
          <iframe
            src={data.video}
            title={`Video prewedding ${data.groomNick} & ${data.brideNick}`}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      </motion.div>
    </section>
  );
}

function Gallery({ design, data }) {
  const [index, setIndex] = useState(null);
  const photos = data.gallery;
  const go = (d) => setIndex((i) => (i + d + photos.length) % photos.length);
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft")
        setIndex((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, photos.length]);
  return (
    <section id="galeri" className="bg-surface px-5 py-20">
      <SectionTitle eyebrow="Galeri" title="Momen Bahagia" design={design} />
      <div className="grid grid-cols-2 gap-2.5">
        {photos.map((src, i) => (
          <motion.button
            key={src + i}
            {...reveal}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Buka foto ${i + 1}`}
            className={`relative overflow-hidden rounded-2xl bg-accent-faint ${i % 3 === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square"}`}
          >
            <span className="absolute inset-0 pattern-layer" />
            <SafeImg
              src={src}
              alt={`Foto ${i + 1}`}
              className="relative h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {index !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Foto ${index + 1} dari ${photos.length}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photos[index]}
              alt={`Foto ${index + 1}`}
              className="max-h-[82vh] max-w-full rounded-lg object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              type="button"
              aria-label="Tutup"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
              onClick={() => setIndex(null)}
            >
              <X className="h-5 w-5" />
            </button>
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Sebelumnya"
                  className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    go(-1);
                  }}
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Berikutnya"
                  className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    go(1);
                  }}
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Gifts({ design, data }) {
  const [copied, setCopied] = useState(null);
  const [copyFailed, setCopyFailed] = useState(null);
  const copy = async (acc) => {
    const text = acc.replace(/\s/g, "");
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Older in-app browsers (and http) block the async clipboard: fall back to a hidden textarea.
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(acc);
      setCopyFailed(null);
      setTimeout(() => setCopied(null), 2200);
    } else {
      // The number stays visible on the card, so ask the guest to copy it by hand.
      setCopyFailed(acc);
      setTimeout(() => setCopyFailed(null), 3200);
    }
  };
  return (
    <section id="hadiah" className="relative overflow-hidden px-6 py-20">
      <div className="absolute inset-0 pattern-layer opacity-60" />
      <div className="relative">
        <SectionTitle
          eyebrow="Tanda Kasih"
          title="Amplop Digital"
          design={design}
        />
        <motion.p
          {...reveal}
          className="mx-auto -mt-4 mb-8 max-w-[340px] text-center text-sm leading-relaxed t-muted"
        >
          Doa restu Anda adalah hadiah terindah. Namun apabila ingin memberikan
          tanda kasih, dapat melalui:
        </motion.p>
        <div className="space-y-4">
          {data.gifts.map((g) => (
            <motion.div
              key={g.account}
              {...reveal}
              className="relative overflow-hidden rounded-[22px] border border-accent-faint bg-surface p-6 shadow-[0_18px_40px_-30px_rgba(0,0,0,0.4)]"
            >
              <div className="flex items-start justify-between">
                <p className="font-heading text-xl t-accent">{g.bank}</p>
                <Emblem motif={design.motif} className="h-8 w-14 opacity-60" />
              </div>
              <p
                className="mt-6 text-[22px] font-medium tracking-[0.14em] tabular-nums t-ink"
                style={{ fontVariantNumeric: "lining-nums tabular-nums" }}
              >
                {g.account}
              </p>
              <p className="mt-1 text-sm t-muted">a.n. {g.name}</p>
              <button
                type="button"
                onClick={() => copy(g.account)}
                className="mt-5 inline-flex h-9 items-center gap-2 rounded-full border border-accent-soft px-4 text-xs font-semibold uppercase tracking-[0.15em] t-accent"
              >
                {copied === g.account ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied === g.account
                  ? "Tersalin"
                  : copyFailed === g.account
                    ? "Salin manual"
                    : "Salin nomor"}
              </button>
            </motion.div>
          ))}
          {data.qris && (
            <motion.div
              {...reveal}
              className="rounded-[22px] border border-accent-faint bg-surface p-6 text-center"
            >
              <p className="font-heading text-xl t-accent">QRIS</p>
              <p className="mt-1 text-xs t-muted">Pindai dengan aplikasi bank atau dompet digital</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.qris}
                alt="Kode QRIS amplop digital"
                loading="lazy"
                className="mx-auto mt-4 w-full max-w-[220px] rounded-lg bg-white p-2"
              />
            </motion.div>
          )}
          {data.giftAddress && (
            <motion.div
              {...reveal}
              className="rounded-[22px] border border-accent-faint bg-surface p-6 text-center"
            >
              <Gift className="mx-auto h-5 w-5 t-accent" />
              <p className="mt-3 text-sm t-muted">Kirim kado ke alamat:</p>
              <p className="mt-1 text-sm t-ink">{data.giftAddress}</p>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

function Wishes({ design, clientId, demo, guest }) {
  const [wishes, setWishes] = useState(() => (demo ? demoWishes() : []));
  const [form, setForm] = useState({
    name: guest || "",
    status: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    api
      .getWishes(clientId)
      .then((rows) => setWishes(rows || []))
      .catch(() => setWishes([]));
  }, [clientId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.status || !form.message.trim()) {
      setError("Mohon isi nama, konfirmasi kehadiran, dan ucapan.");
      return;
    }
    setError("");
    setSending(true);
    const entry = {
      name: form.name.trim().slice(0, 80),
      status: form.status,
      message: form.message.trim().slice(0, 500),
    };
    try {
      if (clientId) {
        await api.addWish(clientId, entry);
        setWishes(await api.getWishes(clientId));
      } else {
        setWishes((w) => [
          {
            ...entry,
            id: `local-${Date.now()}`,
            created_at: new Date().toISOString(),
          },
          ...w,
        ]);
      }
      setForm((f) => ({ ...f, message: "" }));
      setSent(true);
      setTimeout(() => setSent(false), 3000);
    } catch (err) {
      setError(err?.status === 429 ? err.message : "Ucapan belum terkirim. Periksa koneksi lalu coba lagi.");
    } finally {
      setSending(false);
    }
  };

  const mounted = useMounted();
  const attending = wishes.filter((w) => w.status === "hadir").length;

  return (
    <section id="ucapan" className="bg-surface px-6 py-20">
      <SectionTitle
        eyebrow="RSVP"
        title="Konfirmasi & Ucapan"
        design={design}
      />
      <motion.form
        {...reveal}
        onSubmit={submit}
        className="space-y-3"
        noValidate
      >
        <input
          className="field"
          placeholder="Nama Anda"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          maxLength={80}
          aria-label="Nama"
        />
        <div
          className="grid grid-cols-2 gap-2"
          role="radiogroup"
          aria-label="Konfirmasi kehadiran"
        >
          {[
            ["hadir", "Hadir"],
            ["tidak", "Tidak hadir"],
          ].map(([v, l]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={form.status === v}
              onClick={() => setForm({ ...form, status: v })}
              className={`h-11 rounded-[14px] border text-sm font-medium transition-colors ${form.status === v ? "bg-accent t-on-accent border-transparent" : "border-ink-faint t-ink"}`}
            >
              {l}
            </button>
          ))}
        </div>
        <textarea
          className="field resize-none"
          rows={4}
          placeholder="Tulis ucapan dan doa untuk kedua mempelai"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          maxLength={500}
          aria-label="Ucapan"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={sending}
          className="h-12 w-full rounded-full bg-accent text-xs font-semibold uppercase tracking-[0.2em] t-on-accent disabled:opacity-60"
        >
          {sending ? "Mengirim…" : sent ? "Terima kasih!" : "Kirim ucapan"}
        </button>
      </motion.form>

      <div className="mt-10 flex items-center justify-between border-b border-ink-faint pb-3 text-xs uppercase tracking-[0.2em] t-muted">
        <span>{wishes.length} ucapan</span>
        <span>{attending} akan hadir</span>
      </div>
      <ul className="no-scrollbar max-h-[420px] overflow-y-auto">
        {wishes.length === 0 && (
          <li className="py-8 text-center text-sm t-muted">
            Jadilah yang pertama memberikan ucapan.
          </li>
        )}
        {wishes.map((w) => (
          <li
            key={w.id}
            className="flex gap-3 border-b border-ink-faint py-4 last:border-0"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-faint font-heading text-sm t-accent">
              {(w.name || "?")[0].toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold t-ink">
                {w.name}
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${w.status === "hadir" ? "bg-accent-faint t-ink" : "t-muted border border-ink-faint"}`}
                >
                  {w.status === "hadir" ? "Hadir" : "Tidak hadir"}
                </span>
              </p>
              <p className="mt-1 text-sm leading-relaxed t-muted break-words">
                {w.message}
              </p>
              {mounted && (
                <p className="mt-1 text-[11px] t-muted">
                  {timeAgo(w.created_at)}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Closing({ design, data, copy, farewell, theme }) {
  return (
    <section className="relative overflow-hidden px-8 pb-36 pt-20 text-center">
      <div className="absolute inset-0 pattern-layer" />
      <Corner
        type={design.corner}
        className="absolute bottom-3 left-3 h-24 w-24 -scale-y-100"
      />
      <Corner
        type={design.corner}
        className="absolute bottom-3 right-3 h-24 w-24 -scale-100"
      />
      <motion.div {...reveal} className="relative">
        <p className="mx-auto max-w-[340px] text-[15px] leading-relaxed t-muted">
          {copy.closing}
        </p>
        <p className="mt-6 font-heading text-lg t-ink">{farewell}</p>
        <p className="mt-10 text-[11px] uppercase tracking-[0.32em] t-muted">
          Kami yang berbahagia
        </p>
        <p className="mt-3 font-script text-[52px] leading-tight t-accent">
          {data.groomNick} &amp; {data.brideNick}
        </p>
        <Emblem
          motif={design.motif}
          initials={data.initials}
          className="mx-auto mt-6 h-16 w-28"
        />
        {data.demo && (
          <Link
            href={`/undangan/booking?themeId=${theme.id}`}
            target="_top"
            className="mt-10 inline-flex h-12 items-center rounded-full bg-accent px-8 text-xs font-semibold uppercase tracking-[0.2em] t-on-accent"
          >
            Pesan tema {theme.name}
          </Link>
        )}
        <p className="mt-12 text-[11px] tracking-wide t-muted">
          Undangan digital oleh JD Music Entertainment
        </p>
      </motion.div>
    </section>
  );
}

/* -------------------------------------------------------------- Navigation */

function BottomNav({ hasGallery, hasGift }) {
  const items = [
    ["home", "Beranda", Home],
    ["mempelai", "Mempelai", Users],
    ["acara", "Acara", CalendarDays],
    hasGallery && ["galeri", "Galeri", ImageIcon],
    hasGift && ["hadiah", "Hadiah", Gift],
    ["ucapan", "Ucapan", MessageSquare],
  ].filter(Boolean);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasGallery, hasGift]);

  return (
    <motion.nav
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.6, duration: 0.6 }}
      className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-32px)] max-w-[420px] -translate-x-1/2 lg:left-auto lg:right-[20px] lg:translate-x-0"
      aria-label="Navigasi undangan"
    >
      <div className="flex items-center justify-between rounded-full border border-accent-faint bg-surface-glass px-2 py-1.5 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.35)]">
        {items.map(([id, label, Icon]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-label={label}
            className={`flex h-10 flex-1 items-center justify-center rounded-full transition-colors ${active === id ? "bg-accent t-on-accent" : "t-muted"}`}
          >
            <Icon className="h-[18px] w-[18px]" />
          </a>
        ))}
      </div>
    </motion.nav>
  );
}
