/**
 * Generates Meta ad creatives (Facebook + Instagram) for the /ai landing page.
 *
 * Run from the project root:  node tools/ads.mjs
 * Output: marketing/ads/*.png
 *
 * Why these sizes: Meta's "Advantage+ placements" spreads one campaign across
 * Feed, Stories, Reels, Marketplace and more on both Facebook and Instagram —
 * which is the actual mechanism for "reach the maximum people" (one budget,
 * every placement, the algorithm finds who responds). That needs creative in
 * two aspect ratios:
 *   - 1080x1350 (4:5)  — Feed on both platforms, Meta's recommended feed ratio
 *   - 1080x1920 (9:16) — Stories and Reels, full-screen
 *
 * Design choices, each tied to a specific reason rather than decoration:
 *   - A chat-mockup IS the proof. Ads that show the product beat ads that
 *     describe it — this is also the exact UI from the live /ai page, so
 *     someone who taps through sees the same thing they just saw in the ad
 *     (message match: the single biggest lever for ad-to-landing conversion).
 *   - The offer badge ("Founding offer — 50% off setup") is the real,
 *     existing offer from pricing.launchOffer in site.ts — not invented for
 *     the ad. The scarcity is genuine ("first 5 clients"), not a fake timer.
 *   - Stories/Reels format keeps all text and the CTA out of Meta's own
 *     documented UI safe zones (profile/caption overlay top, reply-bar
 *     bottom) — ignoring that is the single most common reason a Story ad's
 *     own CTA ends up covered by Instagram's interface.
 *   - Three headline variants on the Feed format are three different
 *     "hooks" (pain-led, trending POV: format, specificity), meant to run as
 *     separate ads in the same ad set so Meta's delivery system finds which
 *     one actually performs — not meant to all run at once.
 */
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "marketing", "ads");

const INK = "#0A1128";
const NAVY_RAISED = "#17224A";
const AMBER = "#F5A623";
const MIST = "#B8C2D9";
const MIST_DIM = "#8F9ABA";

const GRAIN =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E";

const MARK_SVG =
  '<svg viewBox="0 0 24 24" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
  '<path d="M6.4 3.9h11.2a2.5 2.5 0 0 1 2.5 2.5v6.2a2.5 2.5 0 0 1-2.5 2.5H6.4a2.5 2.5 0 0 1-2.5-2.5V6.4a2.5 2.5 0 0 1 2.5-2.5Z" ' +
  'stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round" fill="none"/>' +
  `<circle cx="7.6" cy="19.9" r="2.35" fill="${AMBER}"/>` +
  "</svg>";

const WHATSAPP_SVG =
  `<svg viewBox="0 0 24 24" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" fill="${INK}">` +
  '<path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.48 1.34 5l-1.42 5.2 5.33-1.4a9.95 9.95 0 0 0 4.7 1.2h.01c5.5 0 9.96-4.47 9.96-9.97A9.9 9.9 0 0 0 19.1 4.9A9.9 9.9 0 0 0 12.04 2Zm0 1.84c2.17 0 4.2.85 5.74 2.38a8.08 8.08 0 0 1 2.38 5.75c0 4.49-3.65 8.13-8.13 8.13a8.2 8.2 0 0 1-4.15-1.13l-.3-.18-3.08.81.82-3-.19-.31a8.12 8.12 0 0 1-1.24-4.32c0-4.48 3.65-8.13 8.15-8.13Zm-3.2 4.3c-.2 0-.52.07-.8.37-.27.3-1.03 1-1.03 2.45s1.05 2.84 1.2 3.04c.15.2 2.06 3.14 5 4.28.7.3 1.24.48 1.67.61.72.23 1.38.2 1.9.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.18-1.42-.08-.13-.28-.2-.58-.35-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.98-.95 1.18-.17.2-.35.22-.65.08-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.65-1.6-.9-2.18-.2-.47-.4-.48-.57-.49h-.54Z"/>' +
  "</svg>";

const CHECK_SVG =
  '<svg viewBox="0 0 24 24" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" fill="none">' +
  '<path d="m4.8 12.6 4.4 4.3 10-10.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
  "</svg>";

/** The phone mock-up: the same conversation shape as the live chat demo. */
function phoneMockup(scale) {
  const w = Math.round(380 * scale);
  const r34 = Math.round(34 * scale);
  const r7 = Math.round(7 * scale);
  const r27 = Math.round(27 * scale);
  return `
  <div style="position:relative; width:${w}px; filter: drop-shadow(0 ${Math.round(40 * scale)}px ${Math.round(70 * scale)}px rgba(0,0,0,0.55));">
    <div style="border-radius:${r34}px; padding:${r7}px; background:linear-gradient(165deg,#2b3461 0%,#161f44 55%,#0c1330 100%);">
      <div style="position:relative; overflow:hidden; border-radius:${r27}px; background:${INK};">
        <div style="display:flex; align-items:center; gap:${Math.round(10 * scale)}px; padding:${Math.round(22 * scale)}px ${Math.round(16 * scale)}px ${Math.round(12 * scale)}px; background:rgba(15,27,61,0.92);">
          <div style="width:${Math.round(34 * scale)}px; height:${Math.round(34 * scale)}px; border-radius:999px; background:${NAVY_RAISED}; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            <div style="width:${Math.round(16 * scale)}px; height:${Math.round(16 * scale)}px;">${MARK_SVG}</div>
          </div>
          <div style="flex:1; min-width:0;">
            <div style="color:#fff; font-family:Inter,sans-serif; font-weight:600; font-size:${Math.round(14 * scale)}px; line-height:1.1;">Your Business</div>
            <div style="display:flex; align-items:center; gap:${Math.round(5 * scale)}px; margin-top:${Math.round(3 * scale)}px;">
              <div style="width:${Math.round(6 * scale)}px; height:${Math.round(6 * scale)}px; border-radius:999px; background:${AMBER};"></div>
              <div style="color:${MIST_DIM}; font-family:Inter,sans-serif; font-size:${Math.round(10.5 * scale)}px;">Replies instantly</div>
            </div>
          </div>
        </div>
        <div style="padding:${Math.round(16 * scale)}px; display:flex; flex-direction:column; gap:${Math.round(10 * scale)}px;">
          <div style="display:flex; justify-content:flex-end;">
            <div style="background:${AMBER}; color:${INK}; border-radius:${Math.round(16 * scale)}px ${Math.round(16 * scale)}px ${Math.round(5 * scale)}px ${Math.round(16 * scale)}px; padding:${Math.round(10 * scale)}px ${Math.round(14 * scale)}px; font-family:Inter,sans-serif; font-size:${Math.round(13.5 * scale)}px; font-weight:500; max-width:80%;">
              Can I come Friday at 3?
            </div>
          </div>
          <div style="display:flex; justify-content:flex-start;">
            <div style="background:${NAVY_RAISED}; color:#fff; border-radius:${Math.round(16 * scale)}px ${Math.round(16 * scale)}px ${Math.round(16 * scale)}px ${Math.round(5 * scale)}px; padding:${Math.round(12 * scale)}px ${Math.round(14 * scale)}px; font-family:Inter,sans-serif; font-size:${Math.round(13.5 * scale)}px; max-width:86%;">
              <div style="display:flex; align-items:center; gap:${Math.round(6 * scale)}px; font-weight:600;">
                <div style="width:${Math.round(14 * scale)}px; height:${Math.round(14 * scale)}px; color:${AMBER};">${CHECK_SVG}</div>
                Booked &mdash; Friday, 3:00&nbsp;pm
              </div>
              <div style="margin-top:${Math.round(8 * scale)}px; background:rgba(245,166,35,0.12); border:1px solid rgba(245,166,35,0.3); border-radius:${Math.round(10 * scale)}px; padding:${Math.round(8 * scale)}px ${Math.round(10 * scale)}px; color:${MIST}; font-size:${Math.round(11 * scale)}px;">
                Reminder sent 24h before. Added to your calendar.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

/** Circular "sticker" badge, rotated, for the real founding-client offer. */
function offerBadge(scale, rotate) {
  const size = Math.round(150 * scale);
  return `
  <div style="
    width:${size}px; height:${size}px; border-radius:999px;
    background:${AMBER}; color:${INK};
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    text-align:center; transform:rotate(${rotate}deg);
    box-shadow:0 ${Math.round(18 * scale)}px ${Math.round(40 * scale)}px -${Math.round(14 * scale)}px rgba(245,166,35,0.65);
    font-family:Inter,sans-serif; flex-shrink:0;
  ">
    <div style="font-size:${Math.round(10.5 * scale)}px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; opacity:0.85;">Founding<br/>offer</div>
    <div style="font-size:${Math.round(23 * scale)}px; font-weight:800; line-height:1.05; margin-top:${Math.round(2 * scale)}px;">50%<br/>OFF</div>
    <div style="font-size:${Math.round(9.5 * scale)}px; font-weight:600; margin-top:${Math.round(2 * scale)}px;">setup fee</div>
  </div>`;
}

function ctaBar(scale) {
  return `
  <div style="display:flex; flex-direction:column; align-items:center; gap:${Math.round(10 * scale)}px;">
    <div style="
      display:flex; align-items:center; gap:${Math.round(10 * scale)}px;
      background:${AMBER}; color:${INK}; border-radius:999px;
      padding:${Math.round(16 * scale)}px ${Math.round(30 * scale)}px;
      font-family:Inter,sans-serif; font-weight:700; font-size:${Math.round(21 * scale)}px;
      box-shadow:0 ${Math.round(10 * scale)}px ${Math.round(30 * scale)}px -${Math.round(10 * scale)}px rgba(245,166,35,0.7);
    ">
      <div style="width:${Math.round(22 * scale)}px; height:${Math.round(22 * scale)}px;">${WHATSAPP_SVG}</div>
      Message us on WhatsApp
    </div>
    <div style="font-family:Inter,sans-serif; color:${MIST_DIM}; font-size:${Math.round(13.5 * scale)}px; letter-spacing:0.02em;">
      From Rs 5,000/month &middot; Mauritius &middot; English &amp; French
    </div>
  </div>`;
}

function logoLockup(scale) {
  return `
  <div style="display:flex; align-items:center; gap:${Math.round(9 * scale)}px;">
    <div style="width:${Math.round(26 * scale)}px; height:${Math.round(26 * scale)}px;">${MARK_SVG}</div>
    <div style="font-family:Fraunces,serif; color:#fff; font-size:${Math.round(17 * scale)}px; letter-spacing:-0.01em;">
      Lumora<span style="margin-left:${Math.round(5 * scale)}px; font-family:Inter,sans-serif; font-size:${Math.round(10 * scale)}px; font-weight:600; letter-spacing:0.16em; text-transform:uppercase; color:${MIST_DIM};">Studio</span>
    </div>
  </div>`;
}

/**
 * Builds one full-bleed ad creative.
 *   width, height   final canvas size in px
 *   safeTop/Bottom  px to keep clear of (Stories/Reels UI overlays; 0 for Feed)
 *   headline        plain text; `accent` is the substring to render in amber
 *   sub             one-line supporting copy under the headline
 */
function buildAdHtml({ width, height, safeTop, safeBottom, headline, accent, sub }) {
  const scale = width / 1080;
  const isStory = height >= 1900;
  const hlSize = Math.round((isStory ? 60 : 56) * scale);
  const accented = accent
    ? headline.replace(accent, `<span style="color:${AMBER};">${accent}</span>`)
    : headline;
  // The phone is the proof — it should dominate the frame, not float in a sea
  // of background. Pushed well past 1:1 with the rest of the canvas scale.
  const phoneScale = scale * (isStory ? 2.25 : 1.95);

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500..700&family=Inter:wght@500;600;700;800&display=block" rel="stylesheet">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html,body { width:${width}px; height:${height}px; overflow:hidden; }
  body { background:${INK}; position:relative; }
  .bg-glow {
    position:absolute; inset:0;
    background:radial-gradient(70% 45% at 50% 0%, rgba(245,166,35,0.26) 0%, rgba(245,166,35,0.07) 42%, transparent 72%);
  }
  .bg-dots {
    position:absolute; inset:0;
    background-image:radial-gradient(rgba(184,194,217,0.22) 1.5px, transparent 1.5px);
    background-size:${Math.round(30 * scale)}px ${Math.round(30 * scale)}px;
    -webkit-mask-image:radial-gradient(60% 55% at 50% 38%, black 0%, transparent 75%);
    mask-image:radial-gradient(60% 55% at 50% 38%, black 0%, transparent 75%);
  }
  .grain { position:absolute; inset:0; opacity:0.05; background-image:url("${GRAIN}"); }
  .frame {
    position:absolute; left:${Math.round(28 * scale)}px; right:${Math.round(28 * scale)}px;
    top:${Math.round((28 + safeTop) * scale)}px; bottom:${Math.round((28 + safeBottom) * scale)}px;
    border:1.5px solid rgba(184,194,217,0.16); border-radius:${Math.round(28 * scale)}px;
  }
  .content {
    position:relative; height:100%; display:flex; flex-direction:column; align-items:center;
    justify-content:center;
    padding:${Math.round((36 + safeTop) * scale)}px ${Math.round(54 * scale)}px ${Math.round((36 + safeBottom) * scale)}px;
  }
  .top { display:flex; flex-direction:column; align-items:center; flex-shrink:0; }
  .top-row { width:100%; display:flex; justify-content:center; margin-bottom:${Math.round(18 * scale)}px; }
  h1 {
    font-family:Fraunces,serif; font-weight:600; color:#fff; text-align:center;
    font-size:${hlSize}px; line-height:1.05; letter-spacing:-0.02em; max-width:96%;
  }
  .sub {
    font-family:Inter,sans-serif; color:${MIST}; text-align:center; font-size:${Math.round(19 * scale)}px;
    line-height:1.4; max-width:84%; margin-top:${Math.round(14 * scale)}px;
  }
  /* Sized to the phone itself (inline-flex, not full-width) so the badge can
     be positioned as a percentage of the PHONE's own box and land on its
     corner — anchored to it, not floating somewhere else on the canvas. */
  .phone-wrap {
    position:relative; display:inline-flex; flex-shrink:0;
    margin-top:${Math.round(30 * scale)}px; margin-bottom:${Math.round(30 * scale)}px;
  }
  .badge-wrap { position:absolute; top:-9%; right:-13%; }
  .bottom { width:100%; display:flex; flex-direction:column; align-items:center; flex-shrink:0; }
</style></head>
<body>
  <div class="bg-glow"></div>
  <div class="bg-dots"></div>
  <div class="grain"></div>
  <div class="frame"></div>
  <div class="content">
    <div class="top">
      <div class="top-row">${logoLockup(scale)}</div>
      <h1>${accented}</h1>
      <p class="sub">${sub}</p>
    </div>
    <div class="phone-wrap">
      ${phoneMockup(phoneScale)}
      <div class="badge-wrap">${offerBadge(scale * 1.08, -9)}</div>
    </div>
    <div class="bottom">${ctaBar(scale)}</div>
  </div>
</body></html>`;
}

async function render(browser, html, width, height, filename) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await page.waitForTimeout(250);
  const png = await page.screenshot({ type: "png" });
  const out = await sharp(png).png({ compressionLevel: 9 }).toBuffer();
  await writeFile(path.join(OUT, filename), out);
  console.log(`  ${filename}  ${(out.length / 1024).toFixed(0)} kB  (${width}x${height})`);
  await page.close();
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

const FEED = { width: 1080, height: 1350, safeTop: 0, safeBottom: 0 };
// Meta's documented Stories/Reels safe zone: keep text/CTA clear of the top
// (profile name + caption overlay) and bottom (reply bar) UI chrome.
const STORY = { width: 1080, height: 1920, safeTop: 250, safeBottom: 320 };

const variants = [
  {
    file: "feed-a-never-miss.png",
    headline: "Never miss a customer again.",
    accent: "customer",
    sub: "An AI assistant that replies to your WhatsApp in seconds — even at 2am.",
  },
  {
    file: "feed-b-pov.png",
    headline: "POV: your WhatsApp replies itself.",
    accent: "itself",
    sub: "Checks your calendar, books the slot, sends the reminder.",
  },
  {
    file: "feed-c-midnight.png",
    headline: "Still typing the same reply at midnight?",
    accent: "midnight",
    sub: "Let an AI answer instantly — in English or French.",
  },
];

console.log("Feed / 4:5 (1080x1350) — three hooks to test as separate ads:");
for (const v of variants) {
  const html = buildAdHtml({ ...FEED, headline: v.headline, accent: v.accent, sub: v.sub });
  await render(browser, html, FEED.width, FEED.height, v.file);
}

console.log("\nStory / Reels (1080x1920) — primary hook, full-screen, safe-zone respected:");
{
  const v = variants[0];
  const html = buildAdHtml({ ...STORY, headline: v.headline, accent: v.accent, sub: v.sub });
  await render(browser, html, STORY.width, STORY.height, "story-a-never-miss.png");
}

await browser.close();
console.log(`\ndone -> ${OUT}`);
