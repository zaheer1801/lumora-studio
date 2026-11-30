/**
 * A tiny static server for the exported `out/` directory.
 *
 * It resolves URLs the way Netlify does for a `trailingSlash: true` export:
 *   /work/        -> out/work/index.html
 *   /work         -> out/work/index.html
 *   /sitemap.xml  -> out/sitemap.xml
 *   anything else -> out/404.html with a 404 status
 *
 * Written here rather than pulled in as a dependency so the audit scripts have
 * no install step and behave identically on any machine.
 */
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

async function firstExisting(candidates) {
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return candidate;
    } catch {
      /* keep looking */
    }
  }
  return null;
}

export async function serve(root, port = 0) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const pathname = decodeURIComponent(url.pathname);

    // Never escape the publish directory.
    const safe = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
    const base = path.join(root, safe);

    const file =
      (await firstExisting([
        base.endsWith(path.sep) || pathname.endsWith("/")
          ? path.join(base, "index.html")
          : base,
        path.join(base, "index.html"),
        `${base}.html`,
      ])) ?? null;

    if (!file) {
      const notFound = path.join(root, "404.html");
      res.writeHead(404, { "content-type": TYPES[".html"] });
      createReadStream(notFound).on("error", () => res.end("404")).pipe(res);
      return;
    }

    res.writeHead(200, {
      "content-type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream",
      "cache-control": "no-store",
    });
    createReadStream(file).pipe(res);
  });

  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
  const { port: actual } = server.address();

  return {
    origin: `http://127.0.0.1:${actual}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

/** Every route the exported site serves, in the order a reviewer should see them. */
export const ROUTES = [
  { path: "/", name: "01-home" },
  { path: "/ai/", name: "02-ai-landing" },
  { path: "/work/", name: "03-work" },
  { path: "/work/altivue/", name: "04-work-altivue" },
  { path: "/work/noria/", name: "05-work-noria" },
  { path: "/services/", name: "06-services" },
  { path: "/pricing/", name: "07-pricing" },
  { path: "/about/", name: "08-about" },
  { path: "/contact/", name: "09-contact" },
  { path: "/contact/thanks/", name: "10-contact-thanks" },
  { path: "/privacy/", name: "11-privacy" },
  { path: "/this-page-does-not-exist/", name: "12-404", expect404: true },
];
