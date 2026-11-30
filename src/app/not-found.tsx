import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, WhatsAppIcon } from "@/components/ui/icons";
import { nav, waMessages, whatsappLink } from "@/config/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/**
 * Custom 404. Sits outside the route groups, so it brings its own navbar and
 * footer rather than inheriting either group's chrome — which also means a bad
 * URL under /ai still gets the full site's navigation to escape with.
 */
export default function NotFound() {
  return (
    <>
      <Navbar />

      <main id="main" className="relative isolate flex flex-1 items-center overflow-hidden bg-ink pt-[4.5rem]">
        <span aria-hidden="true" className="grain-layer" />
        <div
          aria-hidden="true"
          className="glow-amber pointer-events-none absolute inset-x-0 -top-24 h-[28rem] opacity-80"
        />

        <div className="relative container-page py-section">
          <div className="max-w-2xl">
            <p className="font-display text-[clamp(4rem,14vw,8rem)] leading-none tracking-[-0.03em] text-amber/25">
              404
            </p>

            <h1 className="mt-6 text-d2 text-white">This page has gone quiet.</h1>
            <p className="mt-6 max-w-lg text-lead text-mist">
              Which is the one thing we build against. The link may be old, or there may be a typo
              in the address — here is the way back.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <ButtonLink href="/" variant="primary" size="lg" arrow>
                Back to the home page
              </ButtonLink>
              <ButtonAnchor href={whatsappLink(waMessages.general)} variant="secondary" size="lg">
                <WhatsAppIcon className="h-4.5 w-4.5" />
                Message us
              </ButtonAnchor>
            </div>

            <nav aria-label="Site pages" className="rule-dark mt-14 pt-8">
              <h2 className="eyebrow text-mist-dim">Every page on the site</h2>
              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1">
                {[...nav, { label: "AI assistants", href: "/ai" }].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="tap group gap-1.5 text-[1.0625rem] text-white transition-colors duration-200 hover:text-amber"
                    >
                      {item.label}
                      <ArrowRightIcon className="h-4 w-4 text-amber transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
