"use client";

import { PORTRAIT_FRAMES, isFrameAllowedForPackage } from "@/data/invitation-packages";
import { cn } from "@/lib/utils";

function buildScallopPolygon(petals = 12, steps = 48) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const r = 46.2 + 3.8 * Math.cos(petals * theta);
    const x = (50 + r * Math.cos(theta)).toFixed(1);
    const y = (50 + r * Math.sin(theta)).toFixed(1);
    pts.push(`${x}% ${y}%`);
  }
  return `polygon(${pts.join(", ")})`;
}

const SCALLOP_CLIP = buildScallopPolygon(12, 48);

export const FRAME_SHAPES = {
  arch: { borderRadius: "999px 999px 18px 18px" },
  pointed: {
    clipPath: "polygon(50% 0%, 84% 12%, 100% 28%, 100% 100%, 0% 100%, 0% 28%, 16% 12%)",
  },
  gunungan: {
    clipPath: "polygon(50% 0%, 80% 22%, 100% 52%, 100% 100%, 0% 100%, 0% 52%, 20% 22%)",
  },
  gonjong: {
    clipPath: "polygon(0% 6%, 16% 16%, 32% 4%, 50% 14%, 68% 4%, 84% 16%, 100% 6%, 100% 100%, 0% 100%)",
  },
  circle: { borderRadius: "50%", aspectRatio: "1 / 1" },
  oval: { borderRadius: "50%" },
  rounded: { borderRadius: "26px" },
  rect: { borderRadius: "4px" },
  hex: {
    clipPath: "polygon(50% 0%, 100% 18%, 100% 82%, 50% 100%, 0% 82%, 0% 18%)",
  },
  moroccan: { borderRadius: "50% 50% 16px 16px / 36% 36% 16px 16px" },
  deco: {
    clipPath: "polygon(16% 0%, 84% 0%, 100% 12%, 100% 88%, 84% 100%, 16% 100%, 0% 88%, 0% 12%)",
  },
  octagon: {
    clipPath: "polygon(28% 0%, 72% 0%, 100% 22%, 100% 78%, 72% 100%, 28% 100%, 0% 78%, 0% 22%)",
    aspectRatio: "5 / 6",
  },
  scallop: {
    clipPath: SCALLOP_CLIP,
    aspectRatio: "1 / 1",
  },
};

export function getFrameShape(frameId, themeDefaultFrame = "arch") {
  const key = !frameId || frameId === "auto" ? themeDefaultFrame : frameId;
  return FRAME_SHAPES[key] || FRAME_SHAPES.rounded;
}

function MiniFrameThumb({ frameId, themeFrame = "arch", active, locked }) {
  const shape = getFrameShape(frameId, themeFrame);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mx-auto block w-7 transition-transform",
        locked ? "opacity-45" : active ? "scale-105" : ""
      )}
      style={{
        ...shape,
        aspectRatio: shape.aspectRatio || "3 / 4",
        background: active ? "#8F6F2E" : "#C8B89A",
        padding: 2,
      }}
    >
      <span
        className="block h-full w-full"
        style={{
          ...shape,
          aspectRatio: undefined,
          background: active ? "#FDF7E7" : "#F6F3EC",
        }}
      />
    </span>
  );
}

/**
 * Visual selector for the couple portrait frame shape.
 * Respects package tier: Premium locks custom shapes, Eksklusif unlocks 8, Luxury unlocks all 12.
 */
export default function FramePicker({
  value = "auto",
  onChange,
  packageId = "eksklusif",
  themeFrame = "arch",
  compact = false,
}) {
  const current = isFrameAllowedForPackage(value, packageId) ? value : "auto";

  if (packageId === "premium") {
    return (
      <div className="rounded-xl border border-line bg-ivory/70 px-4 py-3 text-[13px] leading-relaxed text-stone">
        Paket <strong className="font-medium text-ink">Premium</strong> memakai bingkai tunggal bawaan budaya tema.
        Naik ke <strong className="font-medium text-ink">Eksklusif</strong> (bingkai ganda + 8 bentuk) atau{" "}
        <strong className="font-medium text-ink">Luxury</strong> (bingkai mahkota berornamen + 12 bentuk) untuk memilih
        gaya bingkai foto mempelai.
      </div>
    );
  }

  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Pilihan bentuk bingkai foto mempelai"
        className={cn(
          "grid gap-2",
          compact ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-3 sm:grid-cols-4 md:grid-cols-6"
        )}
      >
        {PORTRAIT_FRAMES.map((f) => {
          const allowed = isFrameAllowedForPackage(f.id, packageId);
          const active = current === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={!allowed}
              onClick={() => allowed && onChange?.(f.id)}
              title={!allowed ? `${f.label} — khusus paket Luxury` : f.label}
              className={cn(
                "flex flex-col items-center justify-between gap-1.5 rounded-xl border px-2 py-2.5 text-center transition-colors",
                !allowed
                  ? "cursor-not-allowed border-line/60 bg-ivory/40 text-stone/60"
                  : active
                    ? "border-brass bg-ivory ring-1 ring-brass text-ink"
                    : "border-line bg-white text-ink hover:border-ink/30"
              )}
            >
              <MiniFrameThumb frameId={f.id} themeFrame={themeFrame} active={active} locked={!allowed} />
              <span className="line-clamp-2 text-[11.5px] leading-tight">
                {f.label}
                {!allowed && <span className="block text-[10px] text-brass-deep">Luxury</span>}
              </span>
            </button>
          );
        })}
      </div>
      {packageId === "eksklusif" && (
        <p className="mt-2 text-[12px] text-stone">
          Tampil dengan <strong>bingkai ganda berlapis</strong>. 4 bentuk artistik terakhir + mahkota ornamen terbuka di
          paket <strong>Luxury</strong>.
        </p>
      )}
      {packageId === "luxury" && (
        <p className="mt-2 text-[12px] text-stone">
          Tampil dengan <strong>bingkai mahkota berornamen khas tema</strong> dan seluruh 12 bentuk bingkai terbuka.
        </p>
      )}
    </div>
  );
}
