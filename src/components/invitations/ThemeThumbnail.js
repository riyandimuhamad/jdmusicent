"use client";

import { useEffect, useRef, useState } from "react";
import { getThemeDesign } from "@/data/theme-designs";
import { Emblem, Corner, patternImage } from "./motifs";

const requested = new Set();
const DEFAULT_NAMES = ["Arya", "Nadia"];
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&. '-";

/**
 * Loads only the glyphs a thumbnail shows (Google Fonts `text=`), so a font
 * costs a few KB instead of a full family, and only once it is on screen.
 */
function loadThumbnailFonts(design, text) {
  if (typeof document === "undefined") return;
  if (!requested.has("preconnect")) {
    requested.add("preconnect");
    const pc = document.createElement("link");
    pc.rel = "preconnect";
    pc.href = "https://fonts.gstatic.com";
    pc.crossOrigin = "";
    document.head.appendChild(pc);
  }
  const fams = [...new Set([design.fonts.heading, design.fonts.script])];
  const chars = [...new Set(text)].sort().join("");
  const href = `https://fonts.googleapis.com/css2?${fams.map((f) => "family=" + f.replace(/ /g, "+")).join("&")}&text=${encodeURIComponent(chars)}&display=swap`;
  if (requested.has(href)) return;
  requested.add(href);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

/** True once the element comes within `margin` of the viewport; stays true. */
function useNearViewport(ref, eager) {
  const [near, setNear] = useState(eager);
  useEffect(() => {
    if (near) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, ref]);
  return near;
}

/**
 * Miniature of a theme's cover: same palette, fonts, motif and pattern as the
 * live invitation. The ornaments are drawn only when the card nears the
 * screen, so a catalogue of 100+ themes stays light.
 * Size is driven by the parent's width (container query units).
 */
export default function ThemeThumbnail({ themeId, names = DEFAULT_NAMES, date = "19 . 06 . 2027", className = "", eager = false }) {
  const d = getThemeDesign(themeId);
  const p = d.palette;
  const strength = p.dark ? "26" : "20";
  const ref = useRef(null);
  const near = useNearViewport(ref, eager);
  // Names typed by a visitor change on every keystroke: load the whole alphabet once instead.
  const shownText = names === DEFAULT_NAMES ? `${names[0]}${names[1]}&${date}` : ALPHABET + names.join("");
  useEffect(() => {
    if (near) loadThumbnailFonts(d, shownText);
  }, [near, d, shownText]);
  return (
    <div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      style={{
        containerType: "inline-size",
        background: p.bg,
        color: p.ink,
        "--accent": p.accent,
        "--accent2": p.accent2,
        "--bg": p.bg,
        "--surface": p.surface,
        "--font-heading": `'${d.fonts.heading}', serif`,
      }}
    >
      {near && (
        <>
          <div className="absolute inset-0" style={{ backgroundImage: patternImage(d.pattern, p.accent + strength, p.accent2 + strength) }} />
          <div className="absolute inset-[5cqw] rounded-[6cqw] border" style={{ borderColor: p.accent + "66" }} />
          <Corner type={d.corner} className="absolute left-[4cqw] top-[4cqw] h-[22cqw] w-[22cqw]" />
          <Corner type={d.corner} className="absolute right-[4cqw] top-[4cqw] h-[22cqw] w-[22cqw] -scale-x-100" />
          <Corner type={d.corner} className="absolute bottom-[4cqw] left-[4cqw] h-[22cqw] w-[22cqw] -scale-y-100" />
          <Corner type={d.corner} className="absolute bottom-[4cqw] right-[4cqw] h-[22cqw] w-[22cqw] -scale-100" />
          <div className="relative flex h-full flex-col items-center justify-center px-[10cqw] text-center">
            <Emblem motif={d.motif} initials={`${names[0][0]}${names[1][0]}`} className="h-[24cqw] w-[42cqw]" />
            <p className="mt-[4cqw] uppercase" style={{ fontSize: "3.2cqw", letterSpacing: "0.35em", opacity: 0.7 }}>
              {d.style === "modern" ? "The Wedding of" : "Undangan Pernikahan"}
            </p>
            <p className="mt-[3cqw]" style={{ fontFamily: `'${d.fonts.script}', cursive`, fontSize: "15cqw", lineHeight: 1.05, color: p.accent }}>
              {names[0]}
              <span className="block" style={{ fontFamily: `'${d.fonts.heading}', serif`, fontSize: "7cqw", color: p.ink }}>
                &amp;
              </span>
              {names[1]}
            </p>
            <p className="mt-[5cqw] uppercase" style={{ fontFamily: `'${d.fonts.heading}', serif`, fontSize: "3.6cqw", letterSpacing: "0.3em" }}>
              {date}
            </p>
            <span className="mt-[6cqw] rounded-full px-[7cqw] py-[2.4cqw] uppercase" style={{ background: p.accent, color: p.onAccent, fontSize: "2.8cqw", letterSpacing: "0.2em" }}>
              Buka Undangan
            </span>
          </div>
        </>
      )}
    </div>
  );
}
