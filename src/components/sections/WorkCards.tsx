import Link from "next/link";
import clsx from "clsx";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { LaptopFrame } from "@/components/ui/DeviceFrame";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/icons";
import { projects, type Project } from "@/config/site";

/**
 * Case-study cards. Used on the home page (featured) and on /work (full grid).
 *
 * The honesty line is part of the card, not a footnote — these are Zaheer's own
 * brands and the card says so on its face.
 */
export function WorkCard({ project, index }: { project: Project; index: number }) {
  const hero = project.shots[0];
  const flip = index % 2 === 1;

  return (
    <article className="group relative overflow-hidden rounded-3xl bg-navy-raised hairline">
      <div className={clsx("grid items-center gap-8 lg:grid-cols-2 lg:gap-12")}>
        {/* --- screenshot --- */}
        <div
          className={clsx(
            "relative isolate overflow-hidden px-6 pt-8 sm:px-10 sm:pt-12 lg:py-14",
            flip ? "lg:order-2 lg:pl-0 lg:pr-12" : "lg:pl-12 lg:pr-0",
          )}
        >
          <div
            aria-hidden="true"
            className={clsx(
              "pointer-events-none absolute -inset-16 -z-10 blur-2xl",
              project.accent === "amber" ? "glow-amber-soft opacity-80" : "glow-amber-soft opacity-35",
            )}
          />
          {hero && <LaptopFrame shot={{ ...hero, caption: "" }} />}
        </div>

        {/* --- copy --- */}
        <div
          className={clsx(
            "px-6 pb-9 sm:px-10 sm:pb-12 lg:py-14",
            flip ? "lg:order-1 lg:pl-12 lg:pr-0" : "lg:pl-0 lg:pr-12",
          )}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow rounded-full bg-amber/12 px-3 py-1.5 text-amber ring-1 ring-amber/25">
              {project.tag}
            </span>
            <span className="text-[0.8125rem] text-mist-dim">{project.kind}</span>
          </div>

          <h3 className="mt-5 text-d3 text-white">
            <Link
              href={`/work/${project.slug}`}
              // inline-flex + min-h-11 makes the heading link a 44px tap target
              // on a phone; -my-1 absorbs the height it adds to the heading.
              className="-my-1 inline-flex min-h-11 items-center transition-colors hover:text-amber"
            >
              {project.name}
            </Link>
          </h3>

          <p className="mt-4 text-lead text-mist">{project.summary}</p>

          <p className="mt-6 flex items-start gap-3 rounded-xl bg-ink/60 p-4 text-[0.9375rem] text-white ring-1 ring-[color-mix(in_srgb,#F5A623_22%,transparent)]">
            <span aria-hidden="true" className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
            {project.highlight}
          </p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((item) => (
              <li
                key={item}
                className="rounded-full border border-[color-mix(in_srgb,#B8C2D9_18%,transparent)] px-3 py-1 text-[0.75rem] text-mist"
              >
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href={`/work/${project.slug}`} variant="secondary" arrow>
              Read the case study
            </ButtonLink>
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="tap gap-1.5 px-2 text-[0.9375rem] font-medium text-amber transition-colors duration-200 hover:text-amber-soft"
            >
              Visit live site
              <ArrowUpRightIcon className="h-4 w-4" />
            </a>
          </div>

          <p className="mt-7 text-[0.8125rem] leading-relaxed text-mist-dim">{project.honesty}</p>
        </div>
      </div>
    </article>
  );
}

/** Featured-work band for the home page. */
export function FeaturedWork() {
  return (
    <Section tone="ink" divider aria-labelledby="work-heading">
      <SectionHeader
        eyebrow="Selected work"
        headingId="work-heading"
        heading="Two builds you can click into right now."
        lead="Lumora Studio is new, so rather than a wall of borrowed logos, here are the two sites we have built and the systems running behind them. Both are our own brands — we say so on the cards."
      />

      <div className="mt-14 flex flex-col gap-6">
        {projects.map((project, i) => (
          <Reveal key={project.slug} delay={i * 0.06}>
            <WorkCard project={project} index={i} />
          </Reveal>
        ))}
      </div>

      <div className="mt-10">
        <Link
          href="/work"
          className="tap gap-2 text-[0.9375rem] font-medium text-amber transition-colors duration-200 hover:text-amber-soft"
        >
          See both case studies in full
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    </Section>
  );
}
