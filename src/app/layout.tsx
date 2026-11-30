import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { SITE_URL, site } from "@/config/site";
import { OG_IMAGE } from "@/lib/seo";
import "./globals.css";

/**
 * Type pairing: Fraunces + Inter.
 *
 * Fraunces is a variable serif with a genuine optical-size axis, so one family
 * carries both a 5rem hero headline and a 1.25rem card title without the large
 * sizes looking thin or the small ones looking blunt. Its warmth also sits with
 * the amber accent in a way a cold Didone would not — and because it is a
 * serif, the site reads as a studio with a point of view rather than another
 * grotesk-on-dark SaaS template.
 *
 * Inter carries everything a visitor has to read quickly or act on: body copy,
 * labels, buttons, the chat demo. It has the tabular figures the prices and
 * timestamps need, and it stays legible at 13px on a phone.
 *
 * Both are self-hosted by next/font with `display: swap`, so there is no
 * external font request and no flash of invisible text.
 */
const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
  axes: ["SOFT", "WONK", "opsz"],
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: "Zaheer Dreepaul" }],
  creator: "Zaheer Dreepaul",
  publisher: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: "/",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: [OG_IMAGE.url],
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0A1128",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Next 16 no longer neutralises `scroll-behavior: smooth` during route
      // changes unless this is opted into — without it, every navigation would
      // scroll-animate to the top instead of jumping.
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-ink">{children}</body>
    </html>
  );
}
