import Link from "next/link";
import clsx from "clsx";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

/**
 * One button, five dressings. Every variant keeps an AA-or-better text/background
 * pair and a 44px minimum height, so there is no per-page contrast guesswork.
 *
 *   primary        amber fill, ink text    (dark sections, 9.2:1)
 *   secondary      hairline outline, white (dark sections)
 *   onPaper        navy fill, white text   (paper sections, 15.7:1)
 *   onPaperGhost   navy outline, navy text (paper sections)
 *   quiet          text-only with an arrow
 */
export type ButtonVariant = "primary" | "secondary" | "onPaper" | "onPaperGhost" | "quiet";
export type ButtonSize = "md" | "lg";

const base =
  "group relative inline-flex items-center justify-center gap-2 rounded-full font-medium " +
  "transition-[transform,background-color,border-color,color,box-shadow] duration-200 " +
  "ease-[var(--ease-out-soft)] active:translate-y-px disabled:pointer-events-none disabled:opacity-55";

const sizes: Record<ButtonSize, string> = {
  md: "min-h-11 px-5 text-[0.9375rem]",
  lg: "min-h-[3.25rem] px-7 text-base",
};

const variants: Record<ButtonVariant, string> = {
  // overflow-hidden clips the sheen sweep below. Safe here specifically
  // because the primary button never has a child meant to poke outside it
  // (unlike a card with a ribbon badge).
  primary:
    "overflow-hidden bg-amber text-ink shadow-[0_1px_0_0_rgba(255,255,255,0.35)_inset,0_10px_30px_-12px_rgba(245,166,35,0.65)] " +
    "hover:bg-amber-soft hover:shadow-[0_1px_0_0_rgba(255,255,255,0.4)_inset,0_14px_36px_-12px_rgba(245,166,35,0.8)]",
  secondary:
    "border border-[color-mix(in_srgb,#B8C2D9_26%,transparent)] text-white " +
    "hover:border-[color-mix(in_srgb,#B8C2D9_48%,transparent)] hover:bg-[color-mix(in_srgb,#B8C2D9_8%,transparent)]",
  onPaper: "bg-navy text-white hover:bg-ink",
  onPaperGhost:
    "border border-[color-mix(in_srgb,#0F1B3D_22%,transparent)] text-navy hover:border-navy hover:bg-[color-mix(in_srgb,#0F1B3D_5%,transparent)]",
  quiet: "px-0 text-amber hover:text-amber-soft",
};

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
  /** Appends a chevron that nudges right on hover. */
  arrow?: boolean;
};

function Inner({
  children,
  arrow,
  sheen,
}: {
  children: ReactNode;
  arrow?: boolean;
  /** The light sweep on hover — primary buttons only. */
  sheen?: boolean;
}) {
  return (
    <>
      {sheen && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
        />
      )}
      {/* Children are rendered straight into the flex container rather than
          wrapped in a span. Tailwind's preflight sets `svg { display: block }`,
          so an icon inside a shared inline wrapper breaks the label onto its
          own line — which it did, on every icon button on the site. */}
      {children}
      {arrow && (
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5"
          fill="none"
        >
          <path
            d="M3 8h9.5M9 4.5 12.5 8 9 11.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </>
  );
}

/** Internal navigation. Uses next/link so route transitions stay client-side. */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  arrow,
  ...rest
}: CommonProps & { href: string } & Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "className" | "children">) {
  return (
    <Link href={href} className={clsx(base, sizes[size], variants[variant], className)} {...rest}>
      <Inner arrow={arrow} sheen={variant === "primary"}>{children}</Inner>
    </Link>
  );
}

/** External links: WhatsApp, email, live portfolio sites. */
export function ButtonAnchor({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  arrow,
  external = true,
  ...rest
}: CommonProps & { href: string; external?: boolean } & Omit<
    ComponentPropsWithoutRef<"a">,
    "href" | "className" | "children"
  >) {
  const isHttp = href.startsWith("http");
  return (
    <a
      href={href}
      className={clsx(base, sizes[size], variants[variant], className)}
      {...(external && isHttp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      <Inner arrow={arrow} sheen={variant === "primary"}>{children}</Inner>
    </a>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  arrow,
  ...rest
}: CommonProps & ComponentPropsWithoutRef<"button">) {
  return (
    <button className={clsx(base, sizes[size], variants[variant], className)} {...rest}>
      <Inner arrow={arrow} sheen={variant === "primary"}>{children}</Inner>
    </button>
  );
}
