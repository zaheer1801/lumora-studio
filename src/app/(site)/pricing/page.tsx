import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { ButtonAnchor } from "@/components/ui/Button";
import { BundleTable, PricingPlans } from "@/components/sections/Pricing";
import { FoundingOffer } from "@/components/sections/FoundingOffer";
import { SecurityBand } from "@/components/sections/SecurityBand";
import { FinalCta } from "@/components/sections/FinalCta";
import { JsonLd } from "@/components/JsonLd";
import { WhatsAppIcon } from "@/components/ui/icons";
import { faq, pricing, waMessages, whatsappLink } from "@/config/site";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description:
    "AI chatbot from Rs 5,000 a month with Rs 5,000 setup. AI booking assistant from Rs 8,000 a month with Rs 8,000 setup. 3 months upfront −10%, 6 months −15% with free setup. Websites quoted per project.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(faq)} />

      <PageHero
        eyebrow="Pricing"
        heading="The prices are on the page."
        lead="You should not have to book a call to find out what something costs. The assistants have published monthly prices; websites are quoted per project, because a one-page site and a twelve-page site are not the same job."
      >
        <ButtonAnchor href={whatsappLink(waMessages.call)} variant="primary" size="lg">
          <WhatsAppIcon className="h-4.5 w-4.5" />
          Book a free call
        </ButtonAnchor>
      </PageHero>

      {/* --- plans --- */}
      <Section tone="paper" divider aria-labelledby="plans-heading">
        <SectionHeader
          eyebrow="Plans"
          headingId="plans-heading"
          heading="Pick the one that matches your week."
          lead="If you mostly need the questions answered, take Smart Auto-Reply. If what you really need is the calendar filled, take the Booking Assistant."
          tone="light"
        />
        <PricingPlans className="mt-14" />
      </Section>

      {/* --- bundles --- */}
      <Section tone="paper" divider aria-labelledby="bundles-heading">
        <h2 id="bundles-heading" className="sr-only">
          Bundles
        </h2>
        <Reveal>
          <BundleTable />
        </Reveal>
      </Section>

      <FoundingOffer />

      {/* --- FAQ --- */}
      <Section tone="paper" divider aria-labelledby="faq-heading">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeader
              eyebrow="Questions"
              headingId="faq-heading"
              heading="The things people actually ask"
              tone="light"
            />
            <p className="mt-7 text-[0.9375rem] leading-relaxed text-slate">
              Something not here? Send it on WhatsApp — you will get a straight answer, not a
              sales call.
            </p>
            <ButtonAnchor
              href={whatsappLink(waMessages.general)}
              variant="onPaperGhost"
              className="mt-6"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Ask a question
            </ButtonAnchor>
          </div>

          <div className="lg:col-span-8">
            <Accordion items={faq} tone="light" />
            <p className="mt-7 max-w-2xl text-[0.8125rem] leading-relaxed text-slate">
              {pricing.metaFeesNote}
            </p>
          </div>
        </div>
      </Section>

      <SecurityBand tone="ink" />

      <FinalCta
        heading="One call, and you will know the number."
        lead="Fifteen minutes, free, no obligation. You will leave knowing what it would cost for your business and whether it is worth doing."
      />
    </>
  );
}
