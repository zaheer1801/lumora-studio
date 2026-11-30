/**
 * Screenshots the production export, every page at 390 and 1440.
 *
 * Run from the project root (after `npm run build`):
 *   node tools/capture-site.mjs
 *
 * Output: screenshots/<page>-{mobile,desktop}.png
 *
 * Before each capture the page is scrolled from top to bottom and back. That
 * matters: the scroll-in reveals are `once: true`, so without a pass over the
 * whole page the stitched full-page screenshot would show everything below the
 * fold still faded out, and the chat demo would never have started.
 */
import { chromium } from "playwright";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { serve, ROUTES } from "./lib/static-server.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "screenshots");

const SIZES = [
  { label: "desktop", width: 1440, height: 900 },
  { label: "mobile", width: 390, height: 844 },
];

const only = process.argv.slice(2).filter((a) => !a.startsWith("-"));
const routes = only.length
  ? ROUTES.filter((r) => only.some((o) => r.name.includes(o) || r.path.includes(o)))
  : ROUTES;

if (only.length === 0) {
  await rm(OUT, { recursive: true, force: true });
}
await mkdir(OUT, { recursive: true });

const server = await serve(path.join(ROOT, "out"));
const browser = await chromium.launch();
console.log(`serving out/ at ${server.origin}\n`);

for (const size of SIZES) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: 1,
    isMobile: size.width < 500,
    hasTouch: size.width < 500,
  });

  for (const route of routes) {
    const page = await context.newPage();
    try {
      await page.goto(`${server.origin}${route.path}`, { waitUntil: "load", timeout: 30000 });
      await page.waitForTimeout(700);

      // Walk the page so every `whileInView` reveal fires and the chat demo starts.
      await page.evaluate(async () => {
        const step = window.innerHeight * 0.75;
        for (let y = 0; y < document.body.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 160));
        }
        window.scrollTo(0, document.body.scrollHeight);
        await new Promise((r) => setTimeout(r, 400));
        window.scrollTo(0, 0);
      });

      // Long enough for the chat demo's scripted conversation to finish.
      await page.waitForTimeout(13000);

      const file = path.join(OUT, `${route.name}-${size.label}.png`);
      await page.screenshot({ path: file, fullPage: true });

      const height = await page.evaluate(() => document.body.scrollHeight);
      console.log(`  ${route.name}-${size.label}.png  (${size.width}x${height})`);
    } catch (err) {
      console.error(`  FAILED ${route.name}-${size.label}: ${err.message.split("\n")[0]}`);
    } finally {
      await page.close();
    }
  }

  await context.close();
}

await browser.close();
await server.close();
console.log(`\nwritten to ${OUT}`);
