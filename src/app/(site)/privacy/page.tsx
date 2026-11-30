import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { contact, privacy, site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy notice",
  description:
    "What Lumora Studio collects from the contact form on this website, why, where it goes, how long it is kept, and your rights under the Mauritius Data Protection Act 2017.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Privacy notice"
        heading="Short, because we collect very little."
        lead={`Last updated ${privacy.updated}. This covers the contact form on this website. There are no analytics trackers and no advertising cookies on this site.`}
      />

      <Section tone="navy" divider>
        <div className="mx-auto max-w-2xl">
          <ol className="flex flex-col gap-10">
            {privacy.sections.map((section, i) => (
              <li key={section.heading}>
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-sm tabular-nums text-amber/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-d4 text-white">{section.heading}</h2>
                </div>
                <p className="mt-4 pl-[2.1rem] text-[1.0625rem] leading-relaxed text-mist">
                  {section.body}
                </p>
              </li>
            ))}
          </ol>

          <div className="rule-dark mt-12 pt-8">
            <h2 className="text-d4 text-white">Who to write to</h2>
            <p className="mt-4 text-[1.0625rem] leading-relaxed text-mist">
              {site.name}, {contact.city}, {contact.country}.
            </p>
            <ul className="mt-4 flex flex-col gap-2">
              <li>
                <a
                  href={contact.emailHref}
                  className="text-[1.0625rem] text-amber underline decoration-amber/40 underline-offset-4 transition-colors hover:decoration-amber"
                >
                  {contact.email}
                </a>
              </li>
              <li>
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[1.0625rem] text-amber underline decoration-amber/40 underline-offset-4 transition-colors hover:decoration-amber"
                >
                  {contact.phoneDisplay}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Section>
    </>
  );
}
