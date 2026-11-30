import clsx from "clsx";
import type { ReactNode } from "react";

/**
 * Section shells. All vertical rhythm on the site comes from here, so the
 * spacing between bands is consistent instead of hand-tuned per page.
 *
 * `tone` also sets the text colours for everything inside, which is what keeps
 * the amber-on-paper contrast failure from ever happening by accident.
 */

export type Tone = "ink" | "navy" | "navySoft" | "paper";

const toneSurface: Record<Tone, string> = {
  ink: "bg-ink text-mist",
  navy: "bg-navy text-mist",
  navySoft: "bg-navy-soft text-mist",
  paper: "bg-paper text-slate",
};

export function Section({
  id,
  tone = "ink",
  className,
  children,
  divider = false,
  grain = false,
  as: As = "section",
  "aria-labelledby": ariaLabelledBy,
}: {
  id?: string;
  tone?: Tone;
  className?: string;
  children: ReactNode;
  /** Draws a hairline across the top of the band. */
  divider?: boolean;
  /** Adds the film-grain overlay. Hero and footer only. */
  grain?: boolean;
  as?: "section" | "div" | "article" | "aside";
  "aria-labelledby"?: string;
}) {
  return (
    <As
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={clsx(
        // `overflow-x-clip` (not `hidden`) keeps the decorative glows from
        // widening the page without creating a scroll container, so sticky
        // positioning inside a section still works.
        "relative isolate overflow-x-clip py-section",
        toneSurface[tone],
        divider && (tone === "paper" ? "rule-light" : "rule-dark"),
        className,
      )}
    >
      {grain && <span aria-hidden="true" className="grain-layer" />}
      <div className="relative container-page">{children}</div>
    </As>
  );
}

export function Eyebrow({
  children,
  tone = "dark",
  className,
}: {
  children: ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <p
      className={clsx(
        "eyebrow flex items-center gap-2.5",
        tone === "dark" ? "text-amber" : "text-amber-ink",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={clsx(
          "h-px w-6",
          tone === "dark" ? "bg-amber/60" : "bg-amber-ink/45",
        )}
      />
      {children}
    </p>
  );
}

/**
 * Standard section head: eyebrow, h2, lead paragraph.
 * `headingId` lets a section be labelled by its own heading for screen readers.
 */
export function SectionHeader({
  eyebrow,
  heading,
  headingId,
  lead,
  tone = "dark",
  align = "left",
  className,
  children,
}: {
  eyebrow?: string;
  heading: ReactNode;
  headingId?: string;
  lead?: ReactNode;
  tone?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={clsx(
        "flex flex-col gap-5",
        align === "center" ? "mx-auto max-w-3xl text-center items-center" : "max-w-3xl",
        className,
      )}
    >
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <h2
        id={headingId}
        className={clsx("text-d2", tone === "dark" ? "text-white" : "text-navy")}
      >
        {heading}
      </h2>
      {lead && (
        <p
          className={clsx(
            "text-lead max-w-2xl",
            tone === "dark" ? "text-mist" : "text-slate",
          )}
        >
          {lead}
        </p>
      )}
      {children}
    </div>
  );
}

/** A card on a dark band. */
export function Card({
  className,
  children,
  glass: useGlass = false,
  as: As = "div",
}: {
  className?: string;
  children: ReactNode;
  glass?: boolean;
  as?: "div" | "li" | "article";
}) {
  return (
    <As
      className={clsx(
        "relative rounded-2xl p-6 sm:p-7",
        useGlass ? "glass" : "bg-navy-raised hairline",
        className,
      )}
    >
      {children}
    </As>
  );
}

/** A card on a paper band. */
export function CardLight({
  className,
  children,
  as: As = "div",
}: {
  className?: string;
  children: ReactNode;
  as?: "div" | "li" | "article";
}) {
  return (
    <As
      className={clsx(
        "relative rounded-2xl bg-paper-raised hairline-light p-6 sm:p-7",
        className,
      )}
    >
      {children}
    </As>
  );
}
