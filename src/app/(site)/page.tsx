import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { HeroVisual } from "@/components/home/HeroVisual";
import { ServiceCards } from "@/components/sections/ServiceCards";
import { FeaturedWork } from "@/components/sections/WorkCards";
import { ChatDemoBand } from "@/components/sections/ChatDemoBand";
import { ProcessBand } from "@/components/sections/ProcessBand";
import { PricingPreview } from "@/components/sections/Pricing";
import { WhyLumora } from "@/components/sections/WhyLumora";
import { FoundingOffer } from "@/components/sections/FoundingOffer";
import { FinalCta } from "@/components/sections/FinalCta";
import { ClockIcon, PinIcon, WhatsAppIcon } from "@/components/ui/icons";
import { audience, contact, site, waMessages, whatsappLink } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: `${site.name} — ${site.tagline}`,
    description:
      "Premium websites and AI assistants for Mauritian businesses. An assistant that answers your WhatsApp in seconds, 24/7, and books customers into your Google Calendar. Based in Vacoas.",
    path: "/",
  }),
  // The home page carries the full brand lockup, not the "%s · Lumora Studio" template.
  title: { absolute: `${site.name} — ${site.tagline}` },
};

function Hero() {
  return (
    <Section tone="ink" grain className="overflow-hidden pt-14 sm:pt-20">
      <div
        aria-hidden="true"
        className="bg-dot-grid pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="glow-amber pointer-events-none absolute inset-x-0 -top-32 h-[34rem] opacity-90"
      />

      <div className="relative grid items-center gap-20 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <p className="eyebrow flex items-center gap-2.5 text-amber">
            <span aria-hidden="true" className="h-px w-6 bg-amber/60" />
            Websites &amp; AI assistants · Mauritius
          </p>

          <h1 className="mt-7 text-d1 text-white">
            Your business,{" "}
            <span className="text-amber">
              always{" "}
              {/* The rule is on the last word only. Wrapping the whole phrase
                  would stretch it across both lines of the wrapped headline. */}
              <span className="relative inline-block">
                answering.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 8"
                  preserveAspectRatio="none"
                  className="absolute -bottom-[0.06em] left-0 h-[0.16em] w-full text-amber/45"
                >
                  <path
                    d="M3 5.4C55 2.2 118 1.6 170 3.1c38 1.1 82 2.4 127 1.1"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-lead text-mist">
            We design premium websites for Mauritian businesses, and set up AI assistants that
            reply to customers in seconds — day or night — and book them straight into your
            Google Calendar.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <ButtonAnchor href={whatsappLink(waMessages.call)} variant="primary" size="lg">
              <WhatsAppIcon className="h-4.5 w-4.5" />
              Book a free call
            </ButtonAnchor>
            <ButtonLink href="/work" variant="secondary" size="lg" arrow>
              See our work
            </ButtonLink>
          </div>

          <ul className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 text-[0.875rem] text-mist-dim">
            <li className="flex items-center gap-2">
              <PinIcon className="h-4 w-4 text-amber" />
              {contact.city}, Mauritius
            </li>
            <li className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-amber" />
              Replies 24/7, in English or French
            </li>
          </ul>
        </div>

        <div className="lg:col-span-6">
          <HeroVisual />
        </div>
      </div>
    </Section>
  );
}

function Audience() {
  return (
    <Section tone="ink" divider aria-labelledby="audience-heading">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow flex items-center gap-2.5 text-amber">
            <span aria-hidden="true" className="h-px w-6 bg-amber/60" />
            {audience.heading}
          </p>
          <h2 id="audience-heading" className="mt-5 text-d3 text-white">
            {audience.lead}
          </h2>
        </div>

        <ul className="flex flex-col lg:col-span-7">
          {audience.points.map((point, i) => (
            <li
              key={point}
              className={i === 0 ? "flex gap-5 pb-6" : "rule-dark flex gap-5 py-6 last:pb-0"}
            >
              <span className="mt-[0.45rem] font-display text-sm tabular-nums text-amber/70">
                0{i + 1}
              </span>
              <p className="text-lead text-mist">{point}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedWork />
      <Audience />
      <ServiceCards />
      <ChatDemoBand />
      <ProcessBand />
      <PricingPreview />
      <WhyLumora />
      <FoundingOffer />
      <FinalCta />
    </>
  );
}
