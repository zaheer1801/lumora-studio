import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";

// With `output: "export"` these metadata routes must be marked static explicitly.
export const dynamic = "force-static";

/**
 * robots.txt. Everything is crawlable except the form-success page, which has
 * nothing on it worth indexing.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/contact/thanks/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
