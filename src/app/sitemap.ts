import type { MetadataRoute } from "next";
import { SITE_URL, projects } from "@/config/site";

// With `output: "export"` these metadata routes must be marked static explicitly.
export const dynamic = "force-static";

/**
 * sitemap.xml, generated at build time.
 *
 * URLs carry the trailing slash that `trailingSlash: true` makes canonical, so
 * the sitemap, the canonical tags and the served URLs all agree.
 *
 * `/contact/thanks` is deliberately absent: it is a form-success page and is
 * marked noindex.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2025-11-30");

  const pages: { path: string; priority: number; changeFrequency: "monthly" | "yearly" }[] = [
    { path: "/", priority: 1, changeFrequency: "monthly" },
    { path: "/ai/", priority: 0.9, changeFrequency: "monthly" },
    { path: "/services/", priority: 0.9, changeFrequency: "monthly" },
    { path: "/pricing/", priority: 0.9, changeFrequency: "monthly" },
    { path: "/work/", priority: 0.8, changeFrequency: "monthly" },
    ...projects.map((project) => ({
      path: `/work/${project.slug}/`,
      priority: 0.7,
      changeFrequency: "monthly" as const,
    })),
    { path: "/about/", priority: 0.7, changeFrequency: "yearly" },
    { path: "/contact/", priority: 0.8, changeFrequency: "yearly" },
    { path: "/privacy/", priority: 0.3, changeFrequency: "yearly" },
  ];

  return pages.map((page) => ({
    url: `${SITE_URL}${page.path}`,
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
