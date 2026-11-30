import Link from "next/link";
import { Logo } from "@/components/brand/Mark";
import {
  InstagramIcon,
  LanguagesIcon,
  MailIcon,
  PinIcon,
  WhatsAppIcon,
} from "@/components/ui/icons";
import { contact, nav, site } from "@/config/site";

const serviceLinks = [
  { label: "Premium websites", href: "/services#websites" },
  { label: "AI chatbot", href: "/services#chatbot" },
  { label: "AI booking assistant", href: "/services#booking" },
  { label: "Website + AI assistant", href: "/services#combo" },
  { label: "AI assistants for your WhatsApp", href: "/ai" },
];

export function Footer() {
  const year = 2025;

  return (
    <footer className="relative isolate overflow-hidden bg-ink">
      <span aria-hidden="true" className="grain-layer" />
      <div
        aria-hidden="true"
        className="glow-amber pointer-events-none absolute inset-x-0 -bottom-40 h-80 rotate-180 opacity-50"
      />

      <div className="relative container-page">
        <div className="grid gap-12 py-16 md:grid-cols-12 md:py-20">
          {/* --- brand --- */}
          <div className="md:col-span-5 lg:col-span-4">
            <Logo tone="light" markClassName="h-8 w-8" />
            <p className="mt-5 max-w-xs text-[0.9375rem] leading-relaxed text-mist">
              {site.tagline}
            </p>
            <p className="mt-3 font-display text-lg text-amber">{site.aiLine}</p>
          </div>

          {/* --- contact --- */}
          <div className="md:col-span-7 lg:col-span-4">
            <h2 className="eyebrow text-mist-dim">Get in touch</h2>
            <ul className="mt-5 space-y-1">
              <li>
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap group gap-3 text-[0.9375rem] text-white transition-colors duration-200 hover:text-amber"
                >
                  <WhatsAppIcon className="h-4.5 w-4.5 shrink-0 text-amber" />
                  <span>
                    {contact.phoneDisplay}
                    <span className="ml-2 text-[0.8125rem] text-mist-dim">WhatsApp</span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={contact.emailHref}
                  className="tap gap-3 text-[0.9375rem] text-white transition-colors duration-200 hover:text-amber"
                >
                  <MailIcon className="h-4.5 w-4.5 shrink-0 text-amber" />
                  {contact.email}
                </a>
              </li>
              <li>
                <a
                  href={contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap gap-3 text-[0.9375rem] text-white transition-colors duration-200 hover:text-amber"
                >
                  <InstagramIcon className="h-4.5 w-4.5 shrink-0 text-amber" />
                  {contact.instagramHandle}
                </a>
              </li>
              <li className="tap gap-3 text-[0.9375rem] text-mist">
                <PinIcon className="h-4.5 w-4.5 shrink-0 text-amber" />
                {contact.locationLine}
              </li>
              <li className="tap gap-3 text-[0.9375rem] text-mist">
                <LanguagesIcon className="h-4.5 w-4.5 shrink-0 text-amber" />
                {site.languages.join(" and ")}
              </li>
            </ul>
          </div>

          {/* --- links --- */}
          <div className="grid gap-10 sm:grid-cols-2 md:col-span-12 lg:col-span-4">
            <div>
              <h2 className="eyebrow text-mist-dim">Studio</h2>
              <ul className="mt-5 space-y-0.5">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="tap text-[0.9375rem] text-mist transition-colors duration-200 hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="eyebrow text-mist-dim">What we do</h2>
              <ul className="mt-5 space-y-0.5">
                {serviceLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="tap text-[0.9375rem] text-mist transition-colors duration-200 hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* --- legal strip --- */}
        <div className="rule-dark flex flex-col gap-4 py-7 text-[0.8125rem] text-mist-dim sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. {contact.city}, {contact.country}.
          </p>
          <div className="flex flex-wrap items-center gap-x-5">
            <Link href="/privacy" className="tap transition-colors duration-200 hover:text-white">
              Privacy
            </Link>
            <Link href="/contact" className="tap transition-colors duration-200 hover:text-white">
              Contact
            </Link>
            <span className="tap">Built in-house in Mauritius.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
