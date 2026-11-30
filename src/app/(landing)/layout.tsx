import Link from "next/link";
import { Logo } from "@/components/brand/Mark";
import { ButtonAnchor } from "@/components/ui/Button";
import { JsonLd } from "@/components/JsonLd";
import { professionalServiceJsonLd } from "@/lib/seo";
import { WhatsAppIcon } from "@/components/ui/icons";
import { contact, landing, site, waMessages, whatsappLink } from "@/config/site";
import { StickyCta } from "@/components/landing/StickyCta";

/**
 * Chrome for the ad landing page.
 *
 * No main navigation by design: traffic arriving from a Facebook, Instagram or
 * TikTok ad has exactly one job to do, and a nav bar is six ways to leave. The
 * logo links home, there is one call to action in the header, and on mobile a
 * sticky WhatsApp bar follows the visitor down the page.
 *
 * This page is meant to be indexed, so there is no `noindex` here.
 */
export default function LandingLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <JsonLd data={professionalServiceJsonLd()} />

      <header className="glass-nav fixed inset-x-0 top-0 z-50 border-b border-[color-mix(in_srgb,#B8C2D9_14%,transparent)]">
        <div className="container-page flex h-[4.25rem] items-center justify-between gap-4">
          <Link
            href="/"
            className="-ml-1 rounded-lg px-1 py-2 transition-opacity duration-200 hover:opacity-80"
          >
            <Logo tone="light" />
          </Link>

          <ButtonAnchor href={whatsappLink(waMessages.booking)} variant="primary">
            <WhatsAppIcon className="h-4 w-4" />
            <span className="hidden sm:inline">{landing.ctaPrimary}</span>
            <span className="sm:hidden">WhatsApp</span>
          </ButtonAnchor>
        </div>
      </header>

      {/* Bottom padding clears the sticky mobile bar. */}
      <main id="main" className="flex-1 pt-[4.25rem] pb-24 sm:pb-0">
        {children}
      </main>

      <footer className="relative isolate overflow-hidden bg-ink">
        <span aria-hidden="true" className="grain-layer" />
        <div className="relative container-page">
          <div className="rule-dark flex flex-col gap-5 py-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Logo tone="light" />
              <p className="mt-3 text-[0.875rem] text-mist">{site.tagline}</p>
            </div>

            <ul className="flex flex-col gap-2 text-[0.875rem] sm:items-end">
              <li>
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap text-white transition-colors hover:text-amber"
                >
                  {contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={contact.emailHref} className="tap text-mist transition-colors hover:text-amber">
                  {contact.email}
                </a>
              </li>
              <li className="text-mist-dim">{contact.locationLine}</li>
            </ul>
          </div>

          <div className="rule-dark flex flex-wrap items-center gap-x-5 gap-y-2 py-6 text-[0.8125rem] text-mist-dim">
            <p className="tap">© 2025 {site.name}.</p>
            <Link href="/privacy" className="tap transition-colors hover:text-white">
              Privacy
            </Link>
            <Link href="/" className="tap transition-colors hover:text-white">
              Full website
            </Link>
          </div>
        </div>
      </footer>

      <StickyCta />
    </>
  );
}
