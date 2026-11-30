import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { CheckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { contact, waMessages, whatsappLink } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

/** Where the Netlify form posts on success. Kept out of search results. */
export const metadata: Metadata = pageMetadata({
  title: "Enquiry received",
  description: "Your enquiry has reached Lumora Studio.",
  path: "/contact/thanks",
  index: false,
});

export default function ThanksPage() {
  return (
    <Section tone="ink" grain className="min-h-[70vh] flex items-center">
      <div
        aria-hidden="true"
        className="glow-amber pointer-events-none absolute inset-x-0 -top-20 h-96 opacity-80"
      />

      <div className="relative mx-auto max-w-2xl text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber text-ink">
          <CheckIcon className="h-7 w-7" />
        </span>

        <h1 className="mt-8 text-d2 text-white">That has reached us.</h1>
        <p className="mx-auto mt-6 max-w-lg text-lead text-mist">
          Thank you — your enquiry is in. {contact.replyTime.toLowerCase()}, and usually sooner.
          If it is urgent, WhatsApp is faster than waiting.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <ButtonAnchor href={whatsappLink(waMessages.general)} variant="primary" size="lg">
            <WhatsAppIcon className="h-4.5 w-4.5" />
            Message us now
          </ButtonAnchor>
          <ButtonLink href="/" variant="secondary" size="lg" arrow>
            Back to the site
          </ButtonLink>
        </div>

        <p className="mt-10 text-[0.875rem] text-mist-dim">
          While you wait, the{" "}
          <ButtonLink href="/work" variant="quiet">
            two case studies
          </ButtonLink>{" "}
          show what gets built.
        </p>
      </div>
    </Section>
  );
}
