import React from "react";
import { getThemeDesign, THEME_DESIGNS } from "@/data/theme-designs";
import { Emblem, Corner, patternImage } from "./motifs";

/**
 * Static miniature of a theme's cover: same palette, fonts, motif and
 * pattern as the live invitation, cheap enough to render 40 times.
 * Size is driven by the parent's width (container query units).
 */
export default function ThemeThumbnail({ themeId, names = ["Arya", "Nadia"], date = "19 . 06 . 2027", className = "" }) {
  const d = getThemeDesign(themeId);
  const p = d.palette;
  const strength = p.dark ? "26" : "20";
  return (
    <div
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
    </div>
  );
}

/** One stylesheet link that loads every font family used by the catalogue. */
export function allThemeFontsHref() {
  const fams = new Set();
  Object.values(THEME_DESIGNS).forEach((d) => {
    fams.add(d.fonts.heading);
    fams.add(d.fonts.script);
  });
  return `https://fonts.googleapis.com/css2?${[...fams].map((f) => "family=" + f.replace(/ /g, "+")).join("&")}&display=swap`;
}
