/**
 * Captures the portfolio screenshots from the two live sites.
 *
 * Run from the project root:  node tools/capture-portfolio.mjs
 * Output: public/work/*.webp at 1440x900 (laptop) and 390x844 (phone).
 *
 * Nothing here is retouched — these are viewport screenshots of the running
 * sites. Videos are nudged a couple of seconds in so a hero shows actual
 * footage rather than a first black frame.
 *
 * Two things learned the hard way, both about the Altivue page, which is
 * ~12,000px tall and carries eleven <video> elements:
 *   - `waitUntil: "load"` never returns, because it waits for every video.
 *   - Scrolling the whole page to prime lazy images crashes the renderer. We
 *     only ever screenshot the viewport, so there is no reason to do it.
 * Each shot also gets its own browser process, so one crash cannot take the
 * rest of the run with it.
 */
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve(import.meta.dirname, "..", "public", "work");
const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

const log = (msg) => process.stdout.write(`${msg}\n`);

/** Play and seek only the videos that are actually on screen. */
async function settleMedia(page) {
  await page
    .evaluate(async () => {
      const onScreen = [...document.querySelectorAll("video")].filter((v) => {
        const r = v.getBoundingClientRect();
        return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
      });

      await Promise.all(
        onScreen.map(async (v) => {
          v.muted = true;
          try {
            await v.play();
          } catch {
            /* autoplay blocked or codec unsupported — the poster frame shows */
          }
          try {
            if (Number.isFinite(v.duration) && v.duration > 0) {
              v.currentTime = Math.min(2.5, v.duration * 0.25);
            }
          } catch {
            /* not seekable yet */
          }
        }),
      );
    })
    .catch(() => {});
  await page.waitForTimeout(2800);
}

async function save(buffer, name, size) {
  await mkdir(OUT, { recursive: true });
  const webp = await sharp(buffer)
    .resize(size.width, size.height, { fit: "cover", position: "top" })
    .webp({ quality: 82, effort: 6 })
    .toBuffer();
  await writeFile(path.join(OUT, `${name}.webp`), webp);
  log(`  ${name}.webp  ${(webp.length / 1024).toFixed(0)} kB`);
}

async function shoot({ url, name, viewport, scrollTo, nudge = -70, prepare, waitFor = 0 }) {
  let browser;
  try {
    browser = await chromium.launch({
      args: [
        "--autoplay-policy=no-user-gesture-required",
        "--hide-scrollbars",
        "--disable-dev-shm-usage",
      ],
    });

    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 2,
      isMobile: viewport.width < 500,
      hasTouch: viewport.width < 500,
    });
    const page = await context.newPage();

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForLoadState("load", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);

    if (scrollTo) {
      const target = page.locator(scrollTo).first();
      if ((await target.count()) > 0) {
        await target.scrollIntoViewIfNeeded({ timeout: 8000 }).catch(() => {});
        // Nudge up so the section heading is not flush against the top edge.
        await page.evaluate((n) => window.scrollBy(0, n), nudge);
        await page.waitForTimeout(1200);
      } else {
        log(`    note: "${scrollTo}" not found, capturing the top of the page`);
      }
    }

    await settleMedia(page);
    if (prepare) await prepare(page);
    if (waitFor) await page.waitForTimeout(waitFor);

    const buffer = await page.screenshot({ type: "png" });
    await save(buffer, name, viewport);
  } catch (err) {
    log(`  FAILED ${name}: ${err.message.split("\n")[0]}`);
  } finally {
    await browser?.close().catch(() => {});
  }
}

/** Opens the Altivue booking modal and advances it to the date/time step. */
async function openAltivueBooking(page) {
  // The site's own wording: "BOOK A PROJECT" in the header, "START A PROJECT"
  // in the hero. Both open the same modal.
  const trigger = page
    .locator("button, a")
    .filter({ hasText: /(book|start)\s+a\s+project/i })
    .first();

  if ((await trigger.count()) > 0) {
    await trigger.click({ timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1200);
  }

  // Step 1 is a grid of services carrying data-service. Choose one, then walk
  // forward to the date step, which is the part worth showing: the calendar
  // reading live availability.
  const service = page.locator("[data-service]").first();
  if ((await service.count()) > 0 && (await service.isVisible().catch(() => false))) {
    await service.click().catch(() => {});
    await page.waitForTimeout(700);

    for (let step = 0; step < 2; step += 1) {
      const next = page.locator("#booking-next");
      if ((await next.count()) === 0 || !(await next.isVisible().catch(() => false))) break;
      if (await next.isDisabled().catch(() => false)) break;
      await next.click().catch(() => {});
      await page.waitForTimeout(1500);

      // Stop as soon as the calendar grid has rendered.
      const cal = page.locator("#cal-grid");
      if ((await cal.count()) > 0 && (await cal.isVisible().catch(() => false))) break;
    }
  }

  const label = await page
    .locator("#booking-step-label")
    .first()
    .textContent()
    .catch(() => null);
  log(`    booking wizard step: ${label?.replace(/\s+/g, " ").trim() ?? "not opened"}`);
}

const ALTIVUE = "https://ornate-jelly-0be410.netlify.app/";
const NORIA = "https://lumora-website-260.netlify.app/";

log("Altivue");
await shoot({ url: ALTIVUE, name: "altivue-hero-desktop", viewport: DESKTOP });
await shoot({
  url: ALTIVUE,
  name: "altivue-booking-desktop",
  viewport: DESKTOP,
  prepare: openAltivueBooking,
  waitFor: 900,
});
await shoot({ url: ALTIVUE, name: "altivue-hero-mobile", viewport: PHONE });

log("Noria");
await shoot({ url: NORIA, name: "noria-hero-desktop", viewport: DESKTOP });
await shoot({
  url: `${NORIA}restaurants`,
  name: "noria-restaurants-desktop",
  viewport: DESKTOP,
  // Scroll down to the B2B enquiry form — that is the point of the page —
  // while keeping enough above it to see what the form belongs to.
  scrollTo: "form",
  nudge: -300,
});
await shoot({ url: NORIA, name: "noria-hero-mobile", viewport: PHONE });

log("done");
