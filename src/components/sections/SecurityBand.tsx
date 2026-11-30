import { Section, SectionHeader, Card } from "@/components/ui/Section";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { ShieldIcon } from "@/components/ui/icons";
import { security } from "@/config/site";

/**
 * Data & security.
 *
 * Deliberately phrased as "low risk, limited to one client" rather than
 * "100% secure" — the second one is not a claim anyone can honestly make.
 */
export function SecurityBand({
  tone = "navy",
  divider = true,
}: {
  tone?: "navy" | "ink" | "navySoft";
  divider?: boolean;
}) {
  return (
    <Section tone={tone} divider={divider} id="security" aria-labelledby="security-heading">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeader
            eyebrow={security.eyebrow}
            headingId="security-heading"
            heading={security.heading}
            lead={security.lead}
          />
          <p className="mt-7 flex items-start gap-3 rounded-xl bg-ink/50 p-5 text-[0.875rem] leading-relaxed text-mist ring-1 ring-[color-mix(in_srgb,#B8C2D9_14%,transparent)]">
            <ShieldIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber" />
            {security.compliance}
          </p>
        </div>

        <RevealGroup as="ul" className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {security.points.map((point) => (
            <RevealItem as="li" key={point.title} className="h-full">
              <Card className="h-full">
                <h3 className="text-[1.0625rem] font-medium text-white">{point.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">{point.body}</p>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </Section>
  );
}
