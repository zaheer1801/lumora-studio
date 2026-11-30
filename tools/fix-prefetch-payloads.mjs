/**
 * Post-build fix for Next.js 16.4.6 + `output: "export"`.
 *
 * THE BUG
 * -------
 * App Router prefetches a route's RSC payload before you click a <Link>. In a
 * static export, Next writes those payloads into nested directories:
 *
 *     out/about/__next.!KHNpdGUp/about/__PAGE__.txt
 *
 * but the browser asks for the same payload as a single flat filename, with the
 * path segments joined by dots:
 *
 *     GET /about/__next.!KHNpdGUp.about.__PAGE__.txt
 *
 * No static host can serve the first as the second, so every prefetch 404s.
 * On Netlify that shows up as a console error on every page — which costs
 * Lighthouse "Best Practices" points — and makes client-side navigation fall
 * back to a full page load.
 *
 * (`!KHNpdGUp` is base64 for `(site)`, our route group. The bug is not caused
 * by route groups: a plain route hits it too.)
 *
 * THE FIX
 * -------
 * After `next build`, walk every `__next.*` directory and write each payload a
 * second time under the flat, dotted name the browser actually requests. The
 * nested originals are left alone.
 *
 * Deliberately dependency-free (node: builtins only) because this runs as part
 * of `npm run build` on Netlify, where `tools/` has no node_modules.
 *
 * Remove this script when Next fixes the export, and check by running
 * `node tools/audit.mjs` — it fails on any console error.
 */
import { readdir, copyFile, stat } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve(import.meta.dirname, "..", "out");

/** Every file under `dir`, as paths relative to `dir`. */
async function walk(dir, prefix = []) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const next = [...prefix, entry.name];
    if (entry.isDirectory()) {
      found.push(...(await walk(path.join(dir, entry.name), next)));
    } else {
      found.push(next);
    }
  }
  return found;
}

/** Find the `__next.*` payload directories anywhere under `out/`. */
async function findPayloadDirs(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) {
      found.push(full);
    } else if (entry.name !== "_next") {
      found.push(...(await findPayloadDirs(full)));
    }
  }
  return found;
}

try {
  await stat(OUT);
} catch {
  console.error(`fix-prefetch-payloads: no ${OUT} directory — run "next build" first.`);
  process.exit(1);
}

const dirs = await findPayloadDirs(OUT);
let written = 0;

for (const dir of dirs) {
  const parent = path.dirname(dir);
  const base = path.basename(dir); // e.g. "__next.!KHNpdGUp"

  for (const segments of await walk(dir)) {
    // out/about/__next.!KHNpdGUp/about/__PAGE__.txt
    //   -> out/about/__next.!KHNpdGUp.about.__PAGE__.txt
    const flat = path.join(parent, [base, ...segments].join("."));
    await copyFile(path.join(dir, ...segments), flat);
    written += 1;
  }
}

console.log(
  `fix-prefetch-payloads: wrote ${written} flat prefetch payload${written === 1 ? "" : "s"} across ${dirs.length} director${dirs.length === 1 ? "y" : "ies"}.`,
);
