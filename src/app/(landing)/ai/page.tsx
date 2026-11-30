import type { Metadata } from "next";
import { Section, SectionHeader, Card } from "@/components/ui/Section";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { ButtonAnchor } from "@/components/ui/Button";
import { ChatDemo } from "@/components/demo/ChatDemo";
import { PricingPlans } from "@/components/sections/Pricing";
import { FoundingOffer } from "@/components/sections/FoundingOffer";
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  ShieldIcon,
  WhatsAppIcon,
} from "@/components/ui/icons";
import { landing, pricing, security, waMessages, whatsappLink } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

/**
 * The ad landing page.
 *
 * One page, one offer, one action. Built to be the destination for paid traffic
 * from Facebook, Instagram and TikTok — and deliberately indexable, because the
 * page answers a real question ("can something answer my WhatsApp for me?")
 * that people also type into Google.
 */
export const metadata: Metadata = pageMetadata({
  title: "Never miss a customer again",
  description:
    "An AI assistant that answers your WhatsApp in seconds, 24/7, and books customers straight into your Google Calendar. From Rs 5,000 a month. Set up in Mauritius by Lumora Studio.",
  path: "/ai",
});

function Hook() {
  return (
    <Section tone="ink" grain className="overflow-hidden pt-12 sm:pt-16">
      <div
        aria-hidden="true"
        className="glow-amber pointer-events-none absolute inset-x-0 -top-32 h-[32rem] opacity-90"
      />

      <div className="relative grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <p className="eyebrow flex items-center gap-2.5 text-amber">
            <span aria-hidden="true" className="h-px w-6 bg-amber/60" />
            AI assistants for Mauritian businesses
          </p>

          <h1 className="mt-7 text-d1 text-white">
            Never miss a{" "}
            <span className="text-amber">customer</span> again.
          </h1>

          <p className="mt-8 max-w-xl text-lead text-mist">{landing.subline}</p>

          <div className="mt-10">
            <ButtonAnchor href={whatsappLink(waMessages.booking)} variant="primary" size="lg">
              <WhatsAppIcon className="h-4.5 w-4.5" />
              {landing.ctaPrimary}
            </ButtonAnchor>
          </div>

          <ul className="mt-11 flex flex-col gap-3">
            {[
              "Replies in seconds, 24 hours a day",
              "Books straight into your Google Calendar",
              "English and French",
              "From Rs 5,000 a month",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-[0.9375rem] text-mist">
                <CheckIcon className="h-4 w-4 shrink-0 text-amber" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6">
          <ChatDemo />
        </div>
      </div>
    </Section>
  );
}

function Problem() {
  return (
    <Section tone="navy" divider aria-labelledby="problem-heading">
      <SectionHeader
        eyebrow={landing.problem.eyebrow}
        headingId="problem-heading"
        heading={landing.problem.heading}
        lead={landing.problem.body}
      />

      <RevealGroup as="ul" className="mt-14 grid gap-5 sm:grid-cols-3">
        {landing.problem.cards.map((card) => (
          <RevealItem as="li" key={card.label} className="h-full">
            <Card className="h-full">
              <p className="eyebrow text-mist-dim">{card.label}</p>
              <p className="mt-4 font-display text-d4 text-amber">{card.value}</p>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">{card.body}</p>
            </Card>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal className="mt-10 flex items-start gap-4 rounded-2xl bg-ink/60 p-6 ring-1 ring-[color-mix(in_srgb,#F5A623_22%,transparent)]">
        <ClockIcon className="mt-0.5 h-6 w-6 shrink-0 text-amber" />
        <p className="text-lead text-white">
          Every message that sits unread overnight is a customer deciding to try somewhere else.
        </p>
      </Reveal>
    </Section>
  );
}

function BookingSteps() {
  return (
    <Section tone="paper" divider aria-labelledby="booking-heading">
      <SectionHeader
        eyebrow="How the booking works"
        headingId="booking-heading"
        heading="Straight into your Google Calendar."
        lead="Not a form that emails you to arrange something later. The assistant reads the calendar you already use, offers what is free, and writes the appointment in."
        tone="light"
      />

      <RevealGroup
        as="ol"
        className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-[color-mix(in_srgb,#0F1B3D_11%,transparent)] md:grid-cols-3"
      >
        {landing.bookingSteps.map((step) => (
          <RevealItem as="li" key={step.step} className="bg-paper-raised p-7 lg:p-9">
            <span className="font-display text-[2.5rem] leading-none text-amber-ink/35">
              {step.step}
            </span>
            <h3 className="mt-5 text-d4 text-navy">{step.title}</h3>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-slate">{step.body}</p>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal className="mt-10 flex flex-wrap items-center gap-4">
        <span className="flex items-center gap-3 text-[0.9375rem] text-slate">
          <CalendarIcon className="h-5 w-5 text-amber-ink" />
          Reminders go out automatically 24 hours before.
        </span>
      </Reveal>
    </Section>
  );
}

function Plans() {
  return (
    <Section tone="paper" divider aria-labelledby="plans-heading">
      <SectionHeader
        eyebrow="Pricing"
        headingId="plans-heading"
        heading="Two plans. Both published."
        lead="No “contact us for a quote” on the assistants — this is what they cost."
        tone="light"
      />

      <PricingPlans className="mt-14" />

      <Reveal className="mt-14">
        <h3 className="text-d4 text-navy">{pricing.bundles.heading}</h3>
        <p className="mt-2 max-w-xl text-[0.9375rem] text-slate">{pricing.bundles.note}</p>

        <div className="mt-6 overflow-x-auto rounded-2xl hairline-light bg-paper-raised">
          <table className="w-full min-w-[34rem] border-collapse text-left">
            <caption className="sr-only">
              Monthly price compared with 3-month and 6-month upfront bundles
            </caption>
            <thead>
              <tr className="rule-light border-t-0">
                {pricing.bundles.columns.map((col) => (
                  <th
                    key={col}
                    scope="col"
                    className="px-5 py-4 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-slate"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pricing.bundles.rows.map((row) => (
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
      </Reveal>
    </Section>
  );
}

function SecurityBullets() {
  return (
    <Section tone="ink" divider aria-labelledby="landing-security-heading">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeader
            eyebrow={security.eyebrow}
            headingId="landing-security-heading"
            heading="Your accounts stay yours."
            lead={security.lead}
          />
        </div>

        <RevealGroup as="ul" className="flex flex-col lg:col-span-7">
          {security.landingBullets.map((bullet, i) => (
            <RevealItem
              as="li"
              key={bullet}
              className={i === 0 ? "flex gap-4 pb-5" : "rule-dark flex gap-4 py-5 last:pb-0"}
            >
              <ShieldIcon className="mt-[0.2rem] h-5 w-5 shrink-0 text-amber" />
              <span className="text-[1.0625rem] leading-relaxed text-mist">{bullet}</span>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </Section>
  );
}

export default function AiLandingPage() {
  return (
    <>
      <Hook />
      <Problem />
      <BookingSteps />
      <Plans />
      <SecurityBullets />
      <FoundingOffer />

      <Section tone="ink" divider grain>
        <div
          aria-hidden="true"
          className="glow-amber pointer-events-none absolute inset-x-0 -top-10 h-96 opacity-70"
        />
        <Reveal className="relative mx-auto max-w-2xl text-center">
          <h2 className="text-d2 text-white">Send one message. See what it costs.</h2>
          <p className="mx-auto mt-5 text-lead text-mist">
            Tell us what your business does and roughly how many messages a day you get. You will
            get a straight answer, not a sales sequence.
          </p>
          <ButtonAnchor
            href={whatsappLink(waMessages.booking)}
            variant="primary"
            size="lg"
            className="mt-10"
          >
            <WhatsAppIcon className="h-4.5 w-4.5" />
            {landing.ctaPrimary}
          </ButtonAnchor>
        </Reveal>
      </Section>
    </>
  );
}
