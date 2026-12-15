import Link from "next/link";

/**
 * Marks example content (see src/data/site-content.js) while developing, so the
 * owner sees what still has to be replaced. Never rendered in production.
 */
export function SampleBadge({ show, className = "" }) {
  if (!show || process.env.NODE_ENV === "production") return null;
  return (
    <span
      className={`pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-amber-300 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-950 shadow ${className}`}
    >
      Konten contoh
    </span>
  );
}

/** Shared building blocks for the public site (navy, ivory, brass). */

export function Eyebrow({ children, tone = "dark", className = "" }) {
  return (
    <p
      className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${
        tone === "light" ? "text-brass" : "text-brass-deep"
      } ${className}`}
    >
      {children}
    </p>
  );
}

export function Container({ children, className = "" }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

const BTN = {
  primary: "bg-brass text-navy hover:bg-[#c9a35b]",
  dark: "bg-navy text-white hover:bg-navy-soft",
  outlineLight: "border border-white/25 text-white hover:border-white/50 hover:bg-white/5",
  outlineDark: "border border-ink/20 text-ink hover:border-ink/40 hover:bg-ink/[0.03]",
};

export function ButtonLink({ href, variant = "primary", className = "", children, ...rest }) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-full px-6 py-3 text-[14px] font-medium transition-colors ${BTN[variant]} ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
}

export function buttonClass(variant = "primary", className = "") {
  return `inline-flex items-center justify-center rounded-full px-6 py-3 text-[14px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${BTN[variant]} ${className}`;
}

/** Thin arrow drawn as text, used instead of icon glyphs. */
export function Arrow() {
  return (
    <span aria-hidden className="ml-2 inline-block transition-transform group-hover:translate-x-0.5">
      →
    </span>
  );
}

/** Thin ornament on the right of a page header: a music stave or an arch frame. */
function HeaderDecor({ kind }) {
  if (kind === "stave") {
    return (
      <svg aria-hidden viewBox="0 0 400 120" preserveAspectRatio="none" className="jd-drift pointer-events-none absolute right-0 top-1/2 hidden h-40 w-[46%] -translate-y-1/2 md:block">
        <defs>
          <linearGradient id="jd-stave-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="0">
            <stop offset="0" stopColor="#B8924A" stopOpacity="0" />
            <stop offset="1" stopColor="#B8924A" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        {[20, 40, 60, 80, 100].map((y) => (
          <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="url(#jd-stave-fade)" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    );
  }
  if (kind === "frame") {
    return (
      <svg aria-hidden viewBox="0 0 200 260" className="jd-float pointer-events-none absolute -bottom-10 right-[6%] hidden h-[280px] opacity-30 md:block">
        <path d="M10 260 V100 A90 90 0 0 1 190 100 V260" fill="none" stroke="#B8924A" strokeWidth="1" />
        <path d="M24 260 V104 A76 76 0 0 1 176 104 V260" fill="none" stroke="#B8924A" strokeWidth="0.6" />
        <circle cx="100" cy="64" r="3" fill="#B8924A" />
      </svg>
    );
  }
  return null;
}

export function PageHeader({ eyebrow, title, children, className = "", decor }) {
  return (
    <section className={`relative overflow-hidden bg-navy pb-14 pt-32 text-white sm:pb-16 sm:pt-36 ${className}`}>
      <div
        aria-hidden
        className="jd-drift pointer-events-none absolute -inset-[8%]"
        style={{ background: "radial-gradient(700px 360px at 88% 0%, rgba(184,146,74,0.13), transparent 62%)" }}
      />
      <HeaderDecor kind={decor} />
      <Container className="relative">
        {eyebrow && (
          <div className="jd-rise">
            <Eyebrow tone="light">{eyebrow}</Eyebrow>
          </div>
        )}
        <h1 className="jd-rise mt-4 max-w-3xl font-serif text-[34px] font-medium leading-[1.12] sm:text-[48px]" style={{ "--rise-i": 1 }}>
          {title}
        </h1>
        {children && (
          <div className="jd-rise mt-5 max-w-2xl text-[15.5px] leading-relaxed text-slate-300" style={{ "--rise-i": 2 }}>
            {children}
          </div>
        )}
      </Container>
    </section>
  );
}
