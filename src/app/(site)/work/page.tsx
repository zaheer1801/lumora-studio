import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { WorkCard } from "@/components/sections/WorkCards";
import { FinalCta } from "@/components/sections/FinalCta";
import { ButtonAnchor } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { projects, waMessages, whatsappLink } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Work",
  description:
    "Two live builds from Lumora Studio: Altivue, a drone brand with a booking system wired into Google Calendar, and Noria, a full brand identity plus a multi-page site. Both are our own brands, labelled honestly.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <>
      <PageHero
        eyebrow="Selected work"
        heading="Two builds, both clickable."
        lead="Lumora Studio is new, so there is no wall of client logos here — and we are not going to borrow any. What there is: two sites we designed and built, the systems running behind them, and an honest label on each saying they are our own brands rather than paying clients."
      >
        <ButtonAnchor href={whatsappLink(waMessages.general)} variant="primary" size="lg">
          <WhatsAppIcon className="h-4.5 w-4.5" />
          Talk about your project
        </ButtonAnchor>
      </PageHero>

      <Section tone="navy" divider aria-labelledby="work-list-heading">
        <h2 id="work-list-heading" className="sr-only">
          Case studies
        </h2>

        <div className="flex flex-col gap-6">
          {projects.map((project, i) => (
            <Reveal key={project.slug} delay={i * 0.06}>
              <WorkCard project={project} index={i} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14 max-w-2xl rounded-2xl bg-navy-raised hairline p-6 sm:p-7">
          <h3 className="text-d4 text-white">What is not on this page</h3>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-mist">
            No testimonials, no client count, no awards and no review stars — because we have not
            earned any yet. The founding-client offer exists precisely so the first five
            businesses have a reason to take a chance on that, and so we end up with real words
            from real clients instead of invented ones.
          </p>
        </Reveal>
      </Section>

      <FinalCta
        heading="Your project could be the third one here."
        lead="Tell us what your business does and what is going wrong — a site that undersells you, messages you cannot keep up with, or both."
      />
    </>
  );
}
