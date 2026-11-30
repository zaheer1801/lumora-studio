import type { Metadata } from "next";
import { SITE_URL, contact, founder, site } from "@/config/site";

/**
 * Per-page metadata, built in one place so no page can drift out of shape.
 *
 * `trailingSlash: true` in next.config.ts means the real URL of every page ends
 * in a slash, so canonical URLs are normalised to match. A canonical that
 * disagrees with the served URL is worse than none.
 */

export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${site.name} — ${site.tagline}`,
};

function canonicalPath(path: string) {
  if (path === "/") return "/";
  const clean = `/${path.replace(/^\/+|\/+$/g, "")}`;
  return `${clean}/`;
}

export function pageMetadata({
  title,
  description,
  path,
  /** Pass false only for pages that should stay out of search results. */
  index = true,
}: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
}): Metadata {
  const url = canonicalPath(path);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: index
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      type: "website",
      url,
      siteName: site.name,
      title: path === "/" ? `${site.name} — ${site.tagline}` : `${title} · ${site.name}`,
      description,
      locale: site.locale,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: path === "/" ? `${site.name} — ${site.tagline}` : `${title} · ${site.name}`,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/* ------------------------------------------------------------------ *
 * Structured data
 * ------------------------------------------------------------------ */

/**
 * ProfessionalService for the studio itself.
 *
 * Note what is NOT here: no aggregateRating, no review, no priceRange built on
 * invented numbers, and no business registration number — the BRN is still
 * pending, and claiming one we do not have in structured data would be a lie
 * told to a machine.
 */
export function professionalServiceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#studio`,
    name: site.name,
    description: site.description,
    slogan: site.tagline,
    url: `${SITE_URL}/`,
    telephone: contact.phoneDisplay,
    email: contact.email,
    image: `${SITE_URL}${OG_IMAGE.url}`,
    logo: `${SITE_URL}/icon.svg`,
    address: {
      "@type": "PostalAddress",
      addressLocality: contact.city,
      addressRegion: contact.region,
      addressCountry: "MU",
    },
    areaServed: {
      "@type": "Country",
      name: "Mauritius",
    },
    availableLanguage: site.languages.map((name) => ({ "@type": "Language", name })),
    sameAs: [contact.instagramUrl],
    founder: {
      "@type": "Person",
      name: founder.name,
      jobTitle: founder.role,
    },
    knowsAbout: [
      "Website design",
      "AI chatbots",
      "WhatsApp Business automation",
      "Appointment booking automation",
      "Google Calendar integration",
      "Aerial drone cinematography",
    ],
  };
}

/** Breadcrumbs for the case-study pages. */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${canonicalPath(item.path)}`,
    })),
  };
}

/** FAQPage for the pricing questions. */
export function faqJsonLd(items: readonly { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
