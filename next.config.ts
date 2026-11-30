import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: `next build` writes a fully static site to `out/`,
  // which is what Netlify publishes. No Node server at runtime.
  output: "export",

  // `/work` -> `/work/` and `work.html` -> `work/index.html`.
  // Safest shape for a plain static host.
  trailingSlash: true,

  // Image Optimization needs a server, so it is disabled for the export.
  // We ship pre-sized, pre-compressed WebP/SVG assets instead.
  images: {
    unoptimized: true,
  },

  // Tailwind v4 runs through Turbopack (the Next 16 default bundler).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
