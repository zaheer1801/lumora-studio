import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Section, Card } from "@/components/ui/Section";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { ChatDemoBand } from "@/components/sections/ChatDemoBand";
import { SecurityBand } from "@/components/sections/SecurityBand";
import { ProcessBand } from "@/components/sections/ProcessBand";
import { FinalCta } from "@/components/sections/FinalCta";
import {
  CalendarIcon,
  CheckIcon,
  ChatIcon,
  DroneIcon,
  GlobeIcon,
  WhatsAppIcon,
} from "@/components/ui/icons";
import { combo, services, waMessages, whatsappLink } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description:
    "Premium websites, an AI chatbot that replies 24/7 on WhatsApp, Instagram and Facebook, and an AI booking assistant that writes appointments into your Google Calendar. Setup from Rs 5,000.",
  path: "/services",
});

const icons = { websites: GlobeIcon, chatbot: ChatIcon, booking: CalendarIcon } as const;

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        heading="Get found. Then answer everyone."
        lead="Three things, and they stack. A site that makes people want to contact you, an assistant that answers them in seconds, and a booking assistant that turns those conversations into appointments in your calendar."
      >
        <ButtonAnchor href={whatsappLink(waMessages.call)} variant="primary" size="lg">
          <WhatsAppIcon className="h-4.5 w-4.5" />
          Book a free call
        </ButtonAnchor>
        <ButtonLink href="/pricing" variant="secondary" size="lg" arrow>
          See prices
        </ButtonLink>
      </PageHero>

      {/* --- the three services in depth --- */}
      {services.map((service, index) => {
        const Icon = icons[service.slug];
        const tone = index % 2 === 0 ? "navy" : "ink";

        return (
          <Section
            key={service.slug}
            id={service.slug}
            tone={tone}
            divider
            aria-labelledby={`${service.slug}-heading`}
          >
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              {/* --- headline column --- */}
              <div className="lg:col-span-5">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber/12 ring-1 ring-amber/25">
                  <Icon className="h-[1.3rem] w-[1.3rem] text-amber" />
                </span>

                <p className="eyebrow mt-7 text-amber">{service.short}</p>
                <h2 id={`${service.slug}-heading`} className="mt-4 text-d2 text-white">
                  {service.name}
                </h2>
                <p className="mt-5 text-lead text-mist">{service.blurb}</p>

                <div className="rule-dark mt-8 pt-7">
                  <p className="font-display text-d4 text-white">{service.priceLine}</p>
                  {service.priceNote && (
                    <p className="mt-2 text-[0.875rem] text-mist-dim">{service.priceNote}</p>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonAnchor href={whatsappLink(service.waMessage)} variant="primary">
                    <WhatsAppIcon className="h-4 w-4" />
                    Ask about this
                  </ButtonAnchor>
                  <ButtonLink href="/pricing" variant="secondary" arrow>
                    Pricing
                  </ButtonLink>
                </div>
              </div>

              {/* --- detail column --- */}
              <div className="lg:col-span-7">
                <RevealGroup as="ul" className="grid gap-5 sm:grid-cols-2">
                  {service.deepDive.map((item) => (
                    <RevealItem as="li" key={item.heading} className="h-full">
                      <Card className="h-full">
                        <h3 className="text-[1.0625rem] font-medium text-white">{item.heading}</h3>
                        <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">
                          {item.body}
                        </p>
                      </Card>
                    </RevealItem>
                  ))}
                </RevealGroup>

                <Reveal className="mt-8">
                  <h3 className="eyebrow text-mist-dim">What you get</h3>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {service.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-mist"
                      >
                        <CheckIcon className="mt-[0.2rem] h-4 w-4 shrink-0 text-amber" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </Reveal>

                {service.slug === "websites" && (
                  <Reveal className="mt-8 flex items-start gap-4 rounded-2xl bg-navy-raised/70 hairline p-5 sm:p-6">
                    <DroneIcon className="mt-0.5 h-6 w-6 shrink-0 text-amber" />
                    <p className="text-[0.9375rem] leading-relaxed text-mist">
                      <strong className="font-medium text-white">Aerial footage, flown in-house.</strong>{" "}
                      Lumora Studio holds a DCA permission for drone work, so a hotel, venue, estate
                      or site can lead with the view instead of a stock photograph. It is the same
                      kit and the same pilot behind Altivue.
                    </p>
                  </Reveal>
                )}
              </div>
            </div>
          </Section>
        );
      })}

      {/* --- the combo --- */}
      <Section tone="navy" divider id="combo" aria-labelledby="combo-heading">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl bg-navy-raised hairline">
            <div
              aria-hidden="true"
              className="glow-amber pointer-events-none absolute inset-x-0 -top-28 h-72 opacity-70"
            />
            <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-12 lg:gap-14 lg:p-14">
              <div className="lg:col-span-6">
                <p className="eyebrow text-amber">Best value</p>
                <h2 id="combo-heading" className="mt-5 text-d2 text-white">
                  {combo.name}
                </h2>
                <p className="mt-5 text-lead text-mist">{combo.blurb}</p>

                <ButtonAnchor
                  href={whatsappLink(combo.waMessage)}
                  variant="primary"
                  size="lg"
                  className="mt-9"
                >
                  <WhatsAppIcon className="h-4.5 w-4.5" />
                  Ask about the combo
                </ButtonAnchor>
              </div>

              <ul className="flex flex-col gap-4 lg:col-span-6">
                {combo.points.map((point) => (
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

      <ChatDemoBand
        tone="ink"
        eyebrow="Try it"
        heading="This is what your customers would see."
        lead="A scripted run-through of the assistant answering a price question, checking the calendar and taking the slot. Then tap a question of your own."
      />

      <ProcessBand />
      <SecurityBand tone="navy" />

      <FinalCta
        heading="Not sure which one you need?"
        lead="Tell us what your week looks like — how many messages, how they arrive, what you keep repeating. The call is free and we will say if an assistant would not help."
      />
    </>
  );
}
