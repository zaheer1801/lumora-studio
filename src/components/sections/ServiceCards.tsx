import Link from "next/link";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { ArrowRightIcon, CalendarIcon, ChatIcon, GlobeIcon } from "@/components/ui/icons";
import { services } from "@/config/site";

const icons = {
  websites: GlobeIcon,
  chatbot: ChatIcon,
  booking: CalendarIcon,
} as const;

/**
 * "What we do" — the three services, on the home page.
 * Each card links through to its own anchor on /services.
 */
export function ServiceCards() {
  return (
    <Section tone="navy" divider aria-labelledby="services-heading">
      <SectionHeader
        eyebrow="What we do"
        headingId="services-heading"
        heading="Two problems, solved properly."
        lead="A website that makes people want to contact you, and an assistant that answers them the moment they do."
      />

      <RevealGroup as="ul" className="mt-14 grid gap-5 md:grid-cols-3">
        {services.map((service) => {
          const Icon = icons[service.slug];
          return (
            <RevealItem as="li" key={service.slug} className="h-full">
              <SpotlightCard className="group flex h-full flex-col">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber/12 ring-1 ring-amber/25">
                  <Icon className="h-5 w-5 text-amber" />
                </span>

                {/* min-h keeps the rule, price and link aligned across the three
                    cards even though one title wraps to two lines. */}
                <h3 className="mt-6 min-h-[2.4em] text-d4 text-white">{service.name}</h3>
                <p className="mt-1.5 text-[0.8125rem] font-medium uppercase tracking-[0.1em] text-amber">
                  {service.short}
                </p>

                <p className="mt-4 flex-1 text-[0.9375rem] leading-relaxed text-mist">
                  {service.blurb}
                </p>

                <p className="rule-dark mt-6 pt-5 font-display text-lg text-white">
                  {service.priceLine}
                </p>

                <Link
                  href={`/services#${service.slug}`}
                  className="tap mt-4 gap-2 text-[0.9375rem] font-medium text-amber transition-colors duration-200 hover:text-amber-soft"
                >
                  How it works
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </SpotlightCard>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </Section>
  );
}
