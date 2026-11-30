import clsx from "clsx";

/**
 * The Lumora Studio mark.
 *
 * A minimal speech bubble whose tail has been replaced by a detached spark of
 * light — the amber dot. One accent colour, no gradients, so it survives being
 * shrunk to a 16px favicon or blown up to a hero watermark.
 *
 * The bubble takes `currentColor`, so it inverts for light sections by setting
 * a text colour on the parent. The spark is always amber.
 */

type MarkProps = {
  /** "outline" reads better large; "solid" holds together at favicon sizes. */
  variant?: "outline" | "solid";
  className?: string;
  /** Set when the mark is the only content of a link or button. */
  title?: string;
};

export function Mark({ variant = "outline", className, title }: MarkProps) {
  const labelled = Boolean(title);

  return (
    <svg
      viewBox="0 0 24 24"
      className={clsx("shrink-0", className)}
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : true}
      aria-label={labelled ? title : undefined}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {variant === "solid" ? (
        <path
          d="M6.4 3h11.2A3.4 3.4 0 0 1 21 6.4v6.2a3.4 3.4 0 0 1-3.4 3.4H6.4A3.4 3.4 0 0 1 3 12.6V6.4A3.4 3.4 0 0 1 6.4 3Z"
          fill="currentColor"
        />
      ) : (
        <path
          d="M6.4 3.9h11.2a2.5 2.5 0 0 1 2.5 2.5v6.2a2.5 2.5 0 0 1-2.5 2.5H6.4a2.5 2.5 0 0 1-2.5-2.5V6.4a2.5 2.5 0 0 1 2.5-2.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}

      {/* The spark: where a speech-bubble tail would be. */}
      <circle cx="7.6" cy="19.9" r="2.35" fill="var(--color-amber, #F5A623)" />
    </svg>
  );
}

/**
 * Mark plus wordmark. `tone` picks the text colour so the same component works
 * on the dark navbar and on a paper section.
 */
export function Logo({
  tone = "light",
  className,
  markClassName,
  showStudio = true,
}: {
  tone?: "light" | "dark";
  className?: string;
  markClassName?: string;
  showStudio?: boolean;
}) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5", className)}>
      <Mark
        variant="outline"
        className={clsx("h-7 w-7", tone === "light" ? "text-white" : "text-navy", markClassName)}
      />
      <span
        className={clsx(
          "font-display text-[1.0625rem] leading-none tracking-[-0.015em]",
          tone === "light" ? "text-white" : "text-navy",
        )}
      >
        Lumora
        {showStudio && (
          <>
            {/* A real space, not just a margin: without it the link's
                accessible name reads "LumoraStudio", which then fails the
                visible-label / accessible-name match. */}{" "}
            <span
              className={clsx(
                "ml-0.5 font-sans text-[0.6875rem] font-medium uppercase tracking-[0.18em]",
                tone === "light" ? "text-mist-dim" : "text-slate",
              )}
            >
              Studio
            </span>
          </>
        )}
      </span>
    </span>
  );
}
