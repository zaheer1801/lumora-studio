"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import clsx from "clsx";

/**
 * A card with a small cursor-following highlight — the "spotlight card"
 * pattern that shows up across the shadcn / Aceternity / Magic UI ecosystem.
 * Kept deliberately restrained for this brand: one soft amber glow, no moving
 * border, no colour shift — a hint of life on hover rather than an effect.
 *
 * Implementation is CSS-only beyond the pointer coordinates: two custom
 * properties track the cursor, and a radial-gradient positioned by them fades
 * in through opacity. Its own `rounded-2xl` clips the gradient to the card's
 * corners — no `overflow-hidden` needed on the card itself, which matters
 * because overflow-hidden would also clip anything that intentionally pokes
 * outside the card (a "most asked for" ribbon, say).
 *
 * `prefers-reduced-motion` already zeroes every transition globally (see
 * globals.css), so on a reduced-motion device the glow still appears on
 * hover, it just doesn't fade in — nothing extra to handle here.
 */
function useSpotlight() {
  const ref = useRef<HTMLDivElement>(null);

  const onMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  return { ref, onMouseMove };
}

function Glow({ tint }: { tint: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
      style={{
        background: `radial-gradient(260px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${tint}, transparent 70%)`,
      }}
    />
  );
}

type SpotlightCardProps = {
  className?: string;
  children: ReactNode;
};

/** Spotlight variant of `Card` (dark surface). */
export function SpotlightCard({ className, children }: SpotlightCardProps) {
  const { ref, onMouseMove } = useSpotlight();
  return (
    <div
      ref={ref}
      onMouseMove={onMouseMove}
      className={clsx(
        "group/spot relative rounded-2xl bg-navy-raised hairline p-6 sm:p-7",
        className,
      )}
    >
      <Glow tint="color-mix(in srgb, #F5A623 16%, transparent)" />
      <div className="relative">{children}</div>
    </div>
  );
}

/** Spotlight variant of `CardLight` (paper surface). */
export function SpotlightCardLight({ className, children }: SpotlightCardProps) {
  const { ref, onMouseMove } = useSpotlight();
  return (
    <div
      ref={ref}
      onMouseMove={onMouseMove}
      className={clsx(
        "group/spot relative rounded-2xl bg-paper-raised hairline-light p-6 sm:p-7",
        className,
      )}
    >
      <Glow tint="color-mix(in srgb, #F5A623 11%, transparent)" />
      <div className="relative">{children}</div>
    </div>
  );
}

/**
 * Spotlight glow with no card chrome of its own — for wrapping an existing,
 * already-styled surface (the work case-study cards) rather than replacing it.
 */
export function SpotlightSurface({
  className,
  children,
  rounded = "rounded-3xl",
}: SpotlightCardProps & { rounded?: string }) {
  const { ref, onMouseMove } = useSpotlight();
  return (
    <div ref={ref} onMouseMove={onMouseMove} className={clsx("group/spot relative", className)}>
      <span
        aria-hidden="true"
        className={clsx(
          "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100",
          rounded,
        )}
        style={{
          background:
            "radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 50%), color-mix(in srgb, #F5A623 10%, transparent), transparent 70%)",
        }}
      />
      {children}
    </div>
  );
}
