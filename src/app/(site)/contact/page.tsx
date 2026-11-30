import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "@/components/contact/ContactForm";
import {
  ClockIcon,
  InstagramIcon,
  LanguagesIcon,
  MailIcon,
  PinIcon,
  WhatsAppIcon,
} from "@/components/ui/icons";
import { contact, site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Talk to Lumora Studio about a website or an AI assistant. WhatsApp +230 5796 0542, email zaheer1801@gmail.com, or send the form. Based in Vacoas, serving all of Mauritius.",
  path: "/contact",
});

const channels = [
  {
    icon: WhatsAppIcon,
    label: "WhatsApp",
    value: contact.phoneDisplay,
    href: contact.whatsappUrl,
    note: "Fastest way to reach us.",
    external: true,
  },
  {
    icon: MailIcon,
    label: "Email",
    value: contact.email,
    href: contact.emailHref,
    note: "Good for longer briefs and attachments.",
    external: false,
  },
  {
    icon: InstagramIcon,
    label: "Instagram",
    value: contact.instagramHandle,
    href: contact.instagramUrl,
    note: "Work in progress and new builds.",
    external: true,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        heading="Tell us what is slipping."
        lead="Messages you cannot keep up with, bookings you are losing, a website that undersells you. Say which one it is and we will tell you honestly whether we can help."
      />

      <Section tone="navy" divider aria-labelledby="contact-heading">
        <h2 id="contact-heading" className="sr-only">
          Ways to get in touch
        </h2>

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* --- direct channels --- */}
          <div className="lg:col-span-5">
            <ul className="flex flex-col gap-3">
              {channels.map((channel) => (
                <li key={channel.label}>
                  <a
                    href={channel.href}
                    {...(channel.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="group flex items-start gap-4 rounded-2xl bg-navy-raised hairline p-5 transition-colors duration-200 hover:border-[color-mix(in_srgb,#F5A623_45%,transparent)]"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber/12 ring-1 ring-amber/25">
                      <channel.icon className="h-5 w-5 text-amber" />
                    </span>
                    <span className="min-w-0">
                      <span className="eyebrow block text-mist-dim">{channel.label}</span>
                      <span className="mt-1.5 block break-words text-[1.0625rem] text-white transition-colors group-hover:text-amber">
                        {channel.value}
                      </span>
                      <span className="mt-1 block text-[0.8125rem] text-mist-dim">
                        {channel.note}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <ul className="mt-8 flex flex-col gap-4 rounded-2xl bg-ink/50 p-6 ring-1 ring-[color-mix(in_srgb,#B8C2D9_12%,transparent)]">
              <li className="flex items-start gap-3 text-[0.9375rem] text-mist">
                <ClockIcon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber" />
                {contact.replyTime}
              </li>
              <li className="flex items-start gap-3 text-[0.9375rem] text-mist">
                <PinIcon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber" />
                {contact.locationLine}
              </li>
              <li className="flex items-start gap-3 text-[0.9375rem] text-mist">
                <LanguagesIcon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber" />
                {site.languages.join(" and ")}
              </li>
            </ul>
          </div>

          {/* --- form --- */}
          <Reveal className="lg:col-span-7">
            <div className="rounded-3xl bg-navy-raised hairline p-6 sm:p-9">
              <h3 className="text-d3 text-white">Send an enquiry</h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">
                Three required fields. The rest helps us come back with something useful rather
                than a generic reply.
              </p>
              <div className="mt-8">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
