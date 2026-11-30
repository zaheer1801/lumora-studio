import { Section, SectionHeader } from "@/components/ui/Section";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { processSteps } from "@/config/site";

/**
 * "How it works" — the paper-coloured inversion in the middle of the dark site.
 * The light band is where the practical questions get answered.
 */
export function ProcessBand({ divider = true }: { divider?: boolean }) {
  return (
    <Section tone="paper" divider={divider} aria-labelledby="process-heading">
      <SectionHeader
        eyebrow="How it works"
        headingId="process-heading"
        heading="Four steps, about two weeks, no surprises."
        lead="You will know the price before anything is built, and you will have read every answer the assistant gives before it answers a single customer."
        tone="light"
      />

      <RevealGroup as="ol" className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-[color-mix(in_srgb,#0F1B3D_11%,transparent)] md:grid-cols-2 lg:grid-cols-4">
        {processSteps.map((item) => (
          <RevealItem as="li" key={item.step} className="bg-paper-raised p-7 lg:p-8">
            <span className="font-display text-[2.5rem] leading-none text-amber-ink/35">
              {item.step}
            </span>
            <h3 className="mt-5 min-h-[2.4em] text-d4 text-navy">{item.title}</h3>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-slate">{item.body}</p>
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}
