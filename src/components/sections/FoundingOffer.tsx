import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { CheckIcon, SparkIcon, WhatsAppIcon } from "@/components/ui/icons";
import { pricing, whatsappLink } from "@/config/site";

/**
 * The founding-client offer.
 *
 * This is what sits where testimonials normally would. Lumora Studio has no
 * clients yet and will not pretend otherwise — so instead of invented praise,
 * the offer makes the first five clients a small, explicit bet.
 */
export function FoundingOffer({ divider = true }: { divider?: boolean }) {
  const offer = pricing.launchOffer;

  return (
    <Section tone="navy" divider={divider} id="founding" aria-labelledby="founding-heading">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-3xl bg-navy-raised hairline">
          <div
            aria-hidden="true"
            className="glow-amber pointer-events-none absolute inset-x-0 -top-24 h-72 opacity-80"
          />
          <span aria-hidden="true" className="grain-layer" />

          <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-12 lg:gap-14 lg:p-14">
            <div className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-2 text-amber">
                <SparkIcon className="h-4 w-4" />
                {offer.eyebrow}
              </p>
              <h2 id="founding-heading" className="mt-5 text-d2 text-white">
                {offer.heading}
              </h2>
              <p className="mt-5 max-w-xl text-lead text-mist">{offer.body}</p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <ButtonAnchor href={whatsappLink(offer.waMessage)} variant="primary" size="lg">
                  <WhatsAppIcon className="h-4.5 w-4.5" />
                  Claim a founding place
                </ButtonAnchor>
                <ButtonLink href="/pricing" variant="secondary" size="lg" arrow>
                  See the prices
                </ButtonLink>
              </div>
            </div>

            <ul className="flex flex-col gap-4 lg:col-span-5">
              {offer.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 rounded-xl bg-ink/50 p-4 text-[0.9375rem] leading-relaxed text-mist ring-1 ring-[color-mix(in_srgb,#B8C2D9_12%,transparent)]"
                >
                  <CheckIcon className="mt-[0.15rem] h-4 w-4 shrink-0 text-amber" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
