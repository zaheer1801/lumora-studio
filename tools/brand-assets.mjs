/**
 * Generates the brand image assets from the one SVG mark.
 *
 * Run from the project root:  node tools/brand-assets.mjs
 *
 * Produces:
 *   public/og.png           1200x630 Open Graph / Twitter card
 *   public/favicon.ico      32px + 16px, PNG-in-ICO
 *   src/app/apple-icon.png  180x180 home-screen icon
 *   public/team/zaheer.jpg  on-brand PLACEHOLDER portrait (not a photo of anyone)
 *
 * The OG card is rendered in a real browser so Fraunces and Inter render
 * properly; everything else is produced with sharp from the same SVG.
 */
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(ROOT, "public");

const INK = "#0A1128";
const NAVY = "#0F1B3D";
const AMBER = "#F5A623";
const MIST = "#B8C2D9";

/* ------------------------------------------------------------------ *
 * The mark, as a standalone SVG string (kept in step with src/app/icon.svg)
 * ------------------------------------------------------------------ */
const markSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">
  <rect width="64" height="64" rx="14" fill="${INK}"/>
  <rect x="12" y="12" width="40" height="26" rx="8" fill="#FFFFFF"/>
  <circle cx="21.5" cy="49.5" r="7" fill="${AMBER}"/>
</svg>`;

/* ------------------------------------------------------------------ *
 * 1. Open Graph card
 * ------------------------------------------------------------------ */
const ogHtml = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..600&family=Inter:wght@400;500;600&display=block" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; }
  body {
    background: ${INK};
    color: #fff;
    font-family: Inter, system-ui, sans-serif;
    position: relative;
    overflow: hidden;
  }
  .glow {
    position: absolute; inset: -20% -10% auto -10%; height: 150%;
    background: radial-gradient(55% 60% at 30% 0%,
      rgba(245,166,35,0.30) 0%, rgba(245,166,35,0.09) 40%, transparent 72%);
  }
  .grain {
    position: absolute; inset: 0; opacity: 0.05; mix-blend-mode: overlay;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .frame { position: absolute; inset: 26px; border: 1px solid rgba(184,194,217,0.18); border-radius: 18px; }
  .wrap { position: relative; height: 100%; padding: 78px 86px; display: flex; flex-direction: column; }
  .lockup { display: flex; align-items: center; gap: 16px; }
  .lockup svg { width: 46px; height: 46px; }
  .name { font-family: Fraunces, Georgia, serif; font-size: 30px; letter-spacing: -0.015em; }
  .studio { font-size: 13px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: ${MIST}; margin-left: 4px; }
  h1 {
    font-family: Fraunces, Georgia, serif;
    font-size: 78px; line-height: 1.02; letter-spacing: -0.03em;
    font-weight: 500; margin-top: auto; max-width: 15.5ch;
  }
  h1 .amber { color: ${AMBER}; }
  p.sub { margin-top: 26px; font-size: 25px; line-height: 1.45; color: ${MIST}; max-width: 30ch; }
  .foot { margin-top: auto; padding-top: 34px; display: flex; align-items: center; gap: 22px;
          border-top: 1px solid rgba(184,194,217,0.18); font-size: 19px; color: ${MIST}; }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: ${AMBER}; }
  .pill { margin-left: auto; background: ${AMBER}; color: ${INK}; font-weight: 600; font-size: 19px;
          padding: 13px 26px; border-radius: 999px; }
</style></head>
<body>
  <div class="glow"></div>
  <div class="grain"></div>
  <div class="frame"></div>
  <div class="wrap">
    <div class="lockup">
      ${markSvg.replace('width="512" height="512"', "")}
      <span class="name">Lumora<span class="studio">Studio</span></span>
    </div>

    <h1>Your business,<br><span class="amber">always answering.</span></h1>
    <p class="sub">Premium websites &amp; AI assistants for Mauritian businesses.</p>

    <div class="foot">
      <span class="dot"></span>
      <span>Vacoas, Mauritius</span>
      <span class="dot"></span>
      <span>English &amp; French</span>
      <span class="pill">lumorastudio.mu</span>
    </div>
  </div>
</body></html>`;

async function buildOg() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(ogHtml, { waitUntil: "load" });
  // Wait for the webfonts, but do not hang forever if Google Fonts is slow.
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await page.waitForTimeout(1200);

  const png = await page.screenshot({ type: "png" });
  const out = await sharp(png).png({ compressionLevel: 9, palette: false }).toBuffer();
  await writeFile(path.join(PUBLIC, "og.png"), out);
  console.log(`og.png              ${(out.length / 1024).toFixed(0)} kB`);
  await browser.close();
}

/* ------------------------------------------------------------------ *
 * 2. favicon.ico — PNG-in-ICO, 32px and 16px
 * ------------------------------------------------------------------ */
function icoFromPngs(pngs) {
  // ICONDIR: reserved(2) + type(2) + count(2)
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // 1 = icon
  header.writeUInt16LE(pngs.length, 4);

  let offset = 6 + pngs.length * 16;
  const entries = [];

  for (const { size, data } of pngs) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width  (0 means 256)
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // palette colours
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += data.length;
  }

  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

async function buildIcons() {
  const svg = Buffer.from(markSvg);

  const sizes = [32, 16];
  const pngs = [];
  for (const size of sizes) {
    const data = await sharp(svg).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
    pngs.push({ size, data });
  }
  const ico = icoFromPngs(pngs);
  await writeFile(path.join(PUBLIC, "favicon.ico"), ico);
  console.log(`favicon.ico         ${(ico.length / 1024).toFixed(1)} kB (32px + 16px)`);

  // Apple touch icon. Next picks this up from app/apple-icon.png.
  const apple = await sharp(Buffer.from(markSvg))
    .resize(180, 180)
    .png({ compressionLevel: 9 })
    .toBuffer();
  await writeFile(path.join(ROOT, "src", "app", "apple-icon.png"), apple);
  console.log(`apple-icon.png      ${(apple.length / 1024).toFixed(1)} kB`);
}

/* ------------------------------------------------------------------ *
 * 3. Portrait PLACEHOLDER
 * ------------------------------------------------------------------ *
 * Deliberately not a photograph and deliberately not an AI face: it says, on
 * its face, that a real photo is still to come. Replace the file, keep the name.
 */
const portraitSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="1100" viewBox="0 0 880 1100">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="#1b2550"/>
      <stop offset="0.55" stop-color="${NAVY}"/>
      <stop offset="1" stop-color="${INK}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.12" r="0.75">
      <stop offset="0" stop-color="${AMBER}" stop-opacity="0.26"/>
      <stop offset="0.45" stop-color="${AMBER}" stop-opacity="0.06"/>
      <stop offset="1" stop-color="${AMBER}" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="880" height="1100" fill="url(#g)"/>
  <rect width="880" height="1100" fill="url(#glow)"/>

  <g opacity="0.14" stroke="${MIST}" stroke-width="1.5" fill="none">
    <circle cx="440" cy="470" r="150"/>
    <path d="M190 900c0-138 112-250 250-250s250 112 250 250"/>
  </g>

  <g transform="translate(440 455)">
    <rect x="-96" y="-62" width="192" height="124" rx="38" fill="#FFFFFF" opacity="0.9"/>
    <circle cx="-50" cy="118" r="33" fill="${AMBER}"/>
  </g>

  <text x="440" y="760" text-anchor="middle" fill="#FFFFFF" opacity="0.92"
        font-family="Georgia, 'Times New Roman', serif" font-size="46">Zaheer Dreepaul</text>
  <text x="440" y="812" text-anchor="middle" fill="${MIST}" opacity="0.85"
        font-family="Helvetica, Arial, sans-serif" font-size="22" letter-spacing="3">PHOTO TO COME</text>
  <text x="440" y="858" text-anchor="middle" fill="${MIST}" opacity="0.6"
        font-family="Helvetica, Arial, sans-serif" font-size="18">public/team/zaheer.jpg</text>
</svg>`;

async function buildPortrait() {
  await mkdir(path.join(PUBLIC, "team"), { recursive: true });
  const jpg = await sharp(Buffer.from(portraitSvg))
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
  await writeFile(path.join(PUBLIC, "team", "zaheer.jpg"), jpg);
  console.log(`team/zaheer.jpg     ${(jpg.length / 1024).toFixed(0)} kB (PLACEHOLDER)`);
}

await mkdir(PUBLIC, { recursive: true });
await buildIcons();
await buildPortrait();
await buildOg();
console.log("done");
