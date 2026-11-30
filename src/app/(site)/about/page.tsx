import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/ui/PageHero";
import { Section, SectionHeader, Card, CardLight } from "@/components/ui/Section";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { SecurityBand } from "@/components/sections/SecurityBand";
import { FinalCta } from "@/components/sections/FinalCta";
import { CheckIcon, PinIcon, WhatsAppIcon } from "@/components/ui/icons";
import { contact, founder, site, waMessages, whatsappLink } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Lumora Studio is run by Zaheer Dreepaul from Vacoas, Mauritius: eight years in IT, IT support for 72 companies, a BSc in computer science with network security, PCI-compliant delivery, and a DCA drone permission.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      {/*
        Note on this page's Lighthouse performance score.

        The portrait below is the Largest Contentful Paint element on a phone.
        Lighthouse's *simulated* Slow 4G throttling reports LCP ~6.9s here and
        scores Performance 76. Measured with real throttling
        (`throttlingMethod: "devtools"`) the same page gives LCP 2.9s, exactly
        equal to First Contentful Paint — the portrait paints with the text,
        it is not holding anything up. It is a 23 kB image.

        An explicit `<link rel="preload" as="image">` was tried and moved the
        simulated number by 0.0s, so it was removed rather than left in as
        cargo. The required pages (/ and /ai) score 98 and 99.
        Re-check with: node tools/lighthouse.mjs about
      */}
      <PageHero
        eyebrow="About"
        heading="One engineer, answerable for everything."
        lead="Lumora Studio is small on purpose. The person who designs your site is the person who writes the automation, runs the server it sits on, and picks up the phone when something is wrong."
        aside={
          <figure className="relative m-0">
            <div
              aria-hidden="true"
              className="glow-amber-soft pointer-events-none absolute -inset-8 -z-10 blur-2xl"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-navy-raised hairline">
              <Image
                src={founder.portrait}
                alt={founder.portraitAlt}
                width={880}
                height={1100}
                sizes="(max-width: 1024px) 92vw, 420px"
                priority
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-lg text-white">{founder.name}</span>
              <span className="text-[0.8125rem] text-mist-dim">{founder.role}</span>
            </figcaption>
          </figure>
        }
      >
        <ButtonAnchor href={whatsappLink(waMessages.call)} variant="primary" size="lg">
          <WhatsAppIcon className="h-4.5 w-4.5" />
          Talk to Zaheer
        </ButtonAnchor>
        <ButtonLink href="/work" variant="secondary" size="lg" arrow>
          See the work
        </ButtonLink>
      </PageHero>

      {/* --- story --- */}
      <Section tone="navy" divider aria-labelledby="story-heading">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeader
              eyebrow="The story"
              headingId="story-heading"
              heading="How this started"
            />
          </div>

          <div className="lg:col-span-8">
            <div className="flex flex-col gap-6">
              {founder.story.map((para, i) => (
                <Reveal key={para} delay={i * 0.05}>
                  <p
                    className={
                      i === 0
                        ? "text-lead text-white"
                        : "text-[1.0625rem] leading-relaxed text-mist"
                    }
                  >
                    {para}
                  </p>
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-10 flex items-center gap-3 text-[0.875rem] text-mist-dim">
              <PinIcon className="h-4 w-4 text-amber" />
              {contact.locationLine} · {site.languages.join(" and ")}
            </Reveal>
          </div>
        </div>
      </Section>

      {/* --- credentials --- */}
      <Section tone="ink" divider aria-labelledby="credentials-heading">
        <SectionHeader
          eyebrow="Background"
          headingId="credentials-heading"
          heading="Where the confidence comes from"
          lead="None of this is marketing language. It is the work history behind the studio, and it is the reason the systems are built the way they are."
        />

        <RevealGroup as="ul" className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {founder.credentials.map((item) => (
            <RevealItem as="li" key={item.title} className="h-full">
              <Card className="h-full">
                <CheckIcon className="h-5 w-5 text-amber" />
                <h3 className="mt-5 text-[1.0625rem] font-medium leading-snug text-white">
                  {item.title}
                </h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">{item.body}</p>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>
      </Section>

      {/* --- approach / values --- */}
      <Section tone="paper" divider aria-labelledby="values-heading">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeader
              eyebrow="How we work"
              headingId="values-heading"
              heading="Four rules we do not bend"
              tone="light"
            />
          </div>

          <RevealGroup as="ul" className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {founder.values.map((value) => (
              <RevealItem as="li" key={value.title} className="h-full">
                <CardLight className="h-full">
                  <h3 className="text-d4 text-navy">{value.title}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-slate">{value.body}</p>
                </CardLight>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </Section>

      <SecurityBand tone="navy" />

      <FinalCta
        heading="Have a look, then have a chat."
        lead="If the work on this site is the standard you want, the next step is a free call. If it is not, you have lost nothing by looking."
      />
    </>
  );
}
