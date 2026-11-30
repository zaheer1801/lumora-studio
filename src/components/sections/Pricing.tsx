import clsx from "clsx";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SpotlightCardLight } from "@/components/ui/SpotlightCard";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { CheckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { pricing, whatsappLink } from "@/config/site";

/**
 * Plan cards. Light band, so the amber accent only ever appears as a fill
 * behind ink text or as the `amber-ink` text colour — never amber type on paper.
 */
export function PricingPlans({ className }: { className?: string }) {
  return (
    <RevealGroup as="ul" className={clsx("grid gap-5 lg:grid-cols-3", className)}>
      {pricing.plans.map((plan) => (
        <RevealItem as="li" key={plan.slug} className="h-full">
          <SpotlightCardLight
            className={clsx(
              "flex h-full flex-col",
              plan.featured &&
                "ring-2 ring-navy shadow-[0_24px_60px_-32px_rgba(15,27,61,0.45)]",
            )}
          >
            {plan.featured && (
              <span className="eyebrow absolute -top-3 left-6 rounded-full bg-navy px-3 py-1.5 text-amber">
                Most asked for
              </span>
            )}

            <h3 className="text-d4 text-navy">{plan.name}</h3>
            <p className="mt-1.5 text-[0.9375rem] text-slate">{plan.tagline}</p>

            {/* Fixed height so the feature lists start on the same line in all
                three cards, whether the plan has a monthly price or not. */}
            <div className="rule-light mt-6 min-h-[8.25rem] pt-6">
              {plan.monthly ? (
                <>
                  <p className="flex items-baseline gap-2">
                    <span className="font-display text-[2.75rem] leading-none tracking-[-0.02em] text-navy">
                      {plan.monthly}
                    </span>
                  </p>
                  <p className="mt-2 text-[0.8125rem] text-slate">{plan.monthlyNote}</p>
                  <p className="mt-3 text-[0.9375rem] font-medium text-amber-ink">
                    Setup {plan.setup}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-[2rem] leading-tight tracking-[-0.02em] text-navy">
                    {plan.setup}
                  </p>
                  <p className="mt-2 text-[0.8125rem] text-slate">{plan.monthlyNote}</p>
                </>
              )}
            </div>

            <ul className="mt-7 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-[0.9375rem] text-slate">
                  <CheckIcon className="mt-[0.2rem] h-4 w-4 shrink-0 text-amber-ink" />
                  {feature}
                </li>
              ))}
            </ul>

            <ButtonAnchor
              href={whatsappLink(plan.waMessage)}
              variant={plan.featured ? "onPaper" : "onPaperGhost"}
              size="lg"
              className="mt-8 w-full"
            >
              <WhatsAppIcon className="h-4.5 w-4.5" />
              {plan.monthly ? "Ask about this plan" : "Get a quote"}
            </ButtonAnchor>
          </SpotlightCardLight>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}

/** The bundle discount table. Scrolls inside itself on narrow screens. */
export function BundleTable() {
  const { bundles } = pricing;

  return (
    <div>
      <h3 className="text-d4 text-navy">{bundles.heading}</h3>
      <p className="mt-2 max-w-xl text-[0.9375rem] text-slate">{bundles.note}</p>

      <div className="mt-6 overflow-x-auto rounded-2xl hairline-light bg-paper-raised">
        <table className="w-full min-w-[34rem] border-collapse text-left">
          <caption className="sr-only">
            Monthly price compared with 3-month and 6-month upfront bundles
          </caption>
          <thead>
            <tr className="rule-light border-t-0">
              {bundles.columns.map((col, i) => (
                <th
                  key={col}
                  scope="col"
                  className={clsx(
                    "px-5 py-4 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-slate",
                    i === 0 ? "w-[32%]" : "tabular-nums",
                  )}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bundles.rows.map((row) => (
              <tr key={row.plan} className="rule-light">
                <th scope="row" className="px-5 py-5 text-[0.9375rem] font-medium text-navy">
                  {row.plan}
                </th>
                <td className="px-5 py-5 text-[0.9375rem] tabular-nums text-slate">{row.one}</td>
                <td className="px-5 py-5 text-[0.9375rem] font-medium tabular-nums text-navy">
                  {row.three}
                </td>
                <td className="px-5 py-5 text-[0.9375rem] font-medium tabular-nums text-navy">
                  {row.six}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-5 max-w-2xl text-[0.8125rem] leading-relaxed text-slate">
        {pricing.metaFeesNote}
      </p>
    </div>
  );
}

/** Pricing preview for the home page: plan cards plus a link to the full page. */
export function PricingPreview() {
  return (
    <Section tone="paper" divider aria-labelledby="pricing-preview-heading">
      <SectionHeader
        eyebrow="Pricing"
        headingId="pricing-preview-heading"
        heading="Published prices. No “contact us for pricing”."
        lead="You can see what the assistants cost before you speak to anyone. Websites are quoted per project, because a one-page site and a twelve-page site are not the same job."
        tone="light"
      />

      <PricingPlans className="mt-14" />

      <Reveal className="mt-10 flex flex-wrap items-center gap-4">
        <ButtonLink href="/pricing" variant="onPaperGhost" arrow>
          Bundles, the founding offer and the FAQ
        </ButtonLink>
        <p className="text-[0.8125rem] text-slate">
          3 months upfront −10% · 6 months −15% and free setup
        </p>
      </Reveal>
    </Section>
  );
}
