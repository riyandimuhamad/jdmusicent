import Link from "next/link";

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

export function PageHeader({ eyebrow, title, children, className = "" }) {
  return (
    <section className={`bg-navy pb-14 pt-32 text-white sm:pb-16 sm:pt-36 ${className}`}>
      <Container>
        {eyebrow && <Eyebrow tone="light">{eyebrow}</Eyebrow>}
        <h1 className="mt-4 max-w-3xl font-serif text-[34px] font-medium leading-[1.12] sm:text-[48px]">{title}</h1>
        {children && <div className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-slate-300">{children}</div>}
      </Container>
    </section>
  );
}
