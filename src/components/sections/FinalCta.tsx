import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { ClockIcon, LanguagesIcon, PinIcon, WhatsAppIcon } from "@/components/ui/icons";
import { contact, site, waMessages, whatsappLink } from "@/config/site";

/** Closing call to action. Last band before the footer on most pages. */
export function FinalCta({
  heading = "Let's find out if this fits your business.",
  lead = "A free call, no obligation, and a straight answer about whether an assistant would actually help you. If it would not, we will tell you.",
  divider = true,
}: {
  heading?: string;
  lead?: string;
  divider?: boolean;
}) {
  return (
    <Section tone="ink" divider={divider} grain aria-labelledby="final-cta-heading">
      <div
        aria-hidden="true"
        className="glow-amber pointer-events-none absolute inset-x-0 -top-10 h-96 opacity-70"
      />

      <Reveal className="relative mx-auto max-w-3xl text-center">
        <p className="eyebrow justify-center text-amber">Get started</p>
        <h2 id="final-cta-heading" className="mt-5 text-d2 text-white">
          {heading}
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lead text-mist">{lead}</p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <ButtonAnchor href={whatsappLink(waMessages.call)} variant="primary" size="lg">
            <WhatsAppIcon className="h-4.5 w-4.5" />
            Book a free call
          </ButtonAnchor>
          <ButtonLink href="/contact" variant="secondary" size="lg" arrow>
            Send a message instead
          </ButtonLink>
        </div>

        <ul className="mt-12 flex flex-col items-center justify-center gap-x-8 gap-y-3 text-[0.875rem] text-mist-dim sm:flex-row">
          <li className="flex items-center gap-2">
            <ClockIcon className="h-4 w-4 text-amber" />
            {contact.replyTime}
          </li>
          <li className="flex items-center gap-2">
            <PinIcon className="h-4 w-4 text-amber" />
            {contact.locationLine}
          </li>
          <li className="flex items-center gap-2">
            <LanguagesIcon className="h-4 w-4 text-amber" />
            {site.languages.join(" / ")}
          </li>
        </ul>
      </Reveal>
    </Section>
  );
}
