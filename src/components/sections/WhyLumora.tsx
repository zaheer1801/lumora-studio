import Image from "next/image";
import Link from "next/link";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";
import { founder } from "@/config/site";

/** The four credentials that matter most to someone deciding on the home page. */
const featured = [0, 2, 4, 6];

/**
 * "Why Lumora" — founder credibility and the security posture, in place of the
 * client logos and review stars a new studio has not earned.
 */
export function WhyLumora() {
  return (
    <Section tone="ink" divider aria-labelledby="why-heading">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        {/* --- portrait --- */}
        <Reveal className="lg:col-span-5">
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
                sizes="(max-width: 1024px) 92vw, 440px"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-lg text-white">{founder.name}</span>
              <span className="text-[0.8125rem] text-mist-dim">{founder.role}</span>
            </figcaption>
          </figure>
        </Reveal>

        {/* --- credibility --- */}
        <div className="lg:col-span-7">
          <SectionHeader
            eyebrow="Why Lumora"
            headingId="why-heading"
            heading="New studio. Not a new engineer."
            lead={founder.lead}
          />

          <RevealGroup as="ul" className="mt-11 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {featured.map((i) => {
              const item = founder.credentials[i];
              return (
                <RevealItem as="li" key={item.title}>
                  <h3 className="flex items-start gap-3 text-[1.0625rem] font-medium text-white">
                    <CheckIcon className="mt-[0.3rem] h-4 w-4 shrink-0 text-amber" />
                    {item.title}
                  </h3>
                  <p className="mt-2 pl-7 text-[0.9375rem] leading-relaxed text-mist">
                    {item.body}
                  </p>
                </RevealItem>
              );
            })}
          </RevealGroup>

          <Link
            href="/about"
            className="tap mt-10 gap-2 text-[0.9375rem] font-medium text-amber transition-colors duration-200 hover:text-amber-soft"
          >
            The full story, and how we work
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </Section>
  );
}
