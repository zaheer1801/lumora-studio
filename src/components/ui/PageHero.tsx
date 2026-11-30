import clsx from "clsx";
import type { ReactNode } from "react";

/**
 * The top of every inner page: eyebrow, h1, lead, optional actions.
 * Shared so page headings keep one size, one measure and one rhythm.
 */
export function PageHero({
  eyebrow,
  heading,
  lead,
  children,
  aside,
  className,
}: {
  eyebrow: string;
  heading: ReactNode;
  lead?: ReactNode;
  /** Buttons or links under the lead. */
  children?: ReactNode;
  /** Optional right-hand column on large screens. */
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={clsx(
        "relative isolate overflow-hidden bg-ink pb-section pt-14 sm:pt-20",
        className,
      )}
    >
      <span aria-hidden="true" className="grain-layer" />
      <div
        aria-hidden="true"
        className="glow-amber pointer-events-none absolute inset-x-0 -top-40 h-[30rem] opacity-80"
      />

      <div className="relative container-page">
        <div
          className={clsx(
            aside ? "grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-16" : undefined,
          )}
        >
          <div className={aside ? "lg:col-span-7" : "max-w-3xl"}>
            <p className="eyebrow flex items-center gap-2.5 text-amber">
              <span aria-hidden="true" className="h-px w-6 bg-amber/60" />
              {eyebrow}
            </p>

            <h1 className="mt-7 text-d1 text-white">{heading}</h1>

            {lead && <p className="mt-7 max-w-2xl text-lead text-mist">{lead}</p>}

            {children && <div className="mt-10 flex flex-wrap items-center gap-3">{children}</div>}
          </div>

          {aside && <div className="lg:col-span-5">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
