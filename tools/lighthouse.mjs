/**
 * Runs Lighthouse (mobile) against the production export.
 *
 * Needs lighthouse installed in tools/ — it is intentionally not a dependency
 * of the site itself, so Netlify never installs it:
 *   cd tools && npm install --no-save lighthouse
 *
 * Then, from the project root, after `npm run build`:
 *   node tools/lighthouse.mjs            # / and /ai
 *   node tools/lighthouse.mjs /pricing/  # any route
 *
 * Reports go to screenshots/lighthouse/*.html so the detail can be read.
 */
import { chromium } from "playwright";
import lighthouse from "lighthouse";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { serve } from "./lib/static-server.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const REPORTS = path.join(ROOT, "screenshots", "lighthouse");

/**
 * Accepts routes with or without slashes ("pricing", "/pricing", "/pricing/").
 * Git Bash on Windows rewrites a bare leading "/" into a Windows path before
 * node ever sees it, so arguments are normalised here rather than assumed.
 */
function normaliseRoute(arg) {
  const bare = arg.replace(/^.*[\\/]([^\\/]+)[\\/]?$/, "$1").replace(/^\/+|\/+$/g, "");
  return bare === "" ? "/" : `/${bare}/`;
}

const args = process.argv.slice(2);
const routes = args.length ? args.map(normaliseRoute) : ["/", "/ai/"];

const server = await serve(path.join(ROOT, "out"));

// Lighthouse drives Chrome over the DevTools protocol, so the browser is
// launched with a fixed remote-debugging port rather than through Playwright's
// own connection.
const PORT = 9222;
const browser = await chromium.launch({
  args: [`--remote-debugging-port=${PORT}`, "--no-first-run", "--no-default-browser-check"],
});

await mkdir(REPORTS, { recursive: true });

const results = [];

for (const route of routes) {
  const url = `${server.origin}${route}`;
  const runnerResult = await lighthouse(
    url,
    {
      port: PORT,
      output: "html",
      logLevel: "error",
      // Lighthouse's default mobile emulation: Moto G Power, 4x CPU throttle,
      // simulated Slow 4G. Deliberately not loosened.
      formFactor: "mobile",
      screenEmulation: { mobile: true, width: 412, height: 823, deviceScaleFactor: 2.625 },
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    },
  );

  const { categories, audits } = runnerResult.lhr;
  const name = route === "/" ? "home" : route.replace(/\//g, "-").replace(/^-|-$/g, "");
  await writeFile(path.join(REPORTS, `${name}.html`), runnerResult.report);

  const scores = Object.fromEntries(
    Object.entries(categories).map(([key, c]) => [key, Math.round(c.score * 100)]),
  );
  results.push({ route, scores, audits });

  console.log(`\n${route}`);
  for (const [key, value] of Object.entries(scores)) {
    const flag = value >= 95 ? "ok " : value >= 90 ? "near" : "LOW";
    console.log(`  ${flag} ${key.padEnd(16)} ${value}`);
  }

  const metrics = [
    "first-contentful-paint",
    "largest-contentful-paint",
    "total-blocking-time",
    "cumulative-layout-shift",
    "speed-index",
  ];
  console.log("  " + metrics.map((m) => `${m.split("-").map((w) => w[0]).join("").toUpperCase()}=${audits[m]?.displayValue ?? "?"}`).join("  "));

  // Anything actually failing, so the fix is obvious.
  const failing = Object.values(audits).filter(
    (a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== "informative",
  );
  if (failing.length) {
    console.log("  failing audits:");
    failing.forEach((a) => console.log(`    - ${a.title}${a.displayValue ? ` (${a.displayValue})` : ""}`));
  }
}

await browser.close();
await server.close();

console.log(`\nreports: ${REPORTS}`);

const worst = Math.min(...results.flatMap((r) => Object.values(r.scores)));
process.exit(worst >= 95 ? 0 : 1);
