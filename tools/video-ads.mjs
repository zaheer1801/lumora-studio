/**
 * Generates a short vertical video ad (Reels / Stories / Feed video) for the
 * /ai landing page, by animating the same visual language as the static ad
 * creative (tools/ads.mjs) and recording it with Playwright.
 *
 * Run from the project root:  node tools/video-ads.mjs
 * Output: marketing/ads/video-never-miss.mp4  (1080x1920, ~8.5s, silent)
 *
 * Pipeline: build an HTML page that plays a one-shot CSS-keyframe animation
 * on load -> Playwright records the page to .webm via its built-in video
 * capture -> the portable ffmpeg binary (@ffmpeg-installer/ffmpeg, installed
 * into tools/node_modules, no system install needed) transcodes that to a
 * web/social-standard H.264 .mp4, since Meta's ad specs list MP4/MOV, not
 * WebM.
 *
 * Why 1080x1920 (9:16) and not square: Reels and Stories are where most
 * video-ad impressions land under Meta's Advantage+ placements, and both
 * are full-screen vertical. A 9:16 video still runs in Feed too (centred,
 * pillarboxed) — the reverse (a square video forced into Reels) looks worse.
 *
 * Deliberately silent, with every beat carried by on-screen text: Meta's own
 * data has long shown most Feed/Story video is watched with sound off, so a
 * voiceover or music track would be lost on most viewers anyway. Captions on
 * screen are not optional here, they're the actual script.
 *
 * The on-screen offer ("50% off setup, first 5 clients") is the same real
 * founding-client offer as the static ads and the pricing page — see the
 * honesty note in tools/ads.mjs.
 */
import { chromium } from "playwright";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, mkdtemp, rm, stat } from "node:fs/promises";
import path from "node:path";
import os from "node:os";

const run = promisify(execFile);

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

const WIDTH = 1080;
const HEIGHT = 1920;
// Meta's documented Stories/Reels safe zone.
const SAFE_TOP = 250;
const SAFE_BOTTOM = 320;

/**
 * The timeline. Each entry is [label, startSeconds] purely for the comment
 * trail below — the actual timing lives in the CSS `animation-delay` values,
 * which reference these same numbers directly so the two can't drift apart.
 *   0.2s  headline in
 *   0.9s  subhead in
 *   1.5s  phone card in
 *   2.3s  customer bubble in
 *   3.3s  bot reply + booking card in
 *   4.3s  offer badge in
 *   5.0s  CTA in, then pulses gently until the clip ends
 * Total record time: 8.5s (last 3.5s is the held final frame + CTA pulse).
 */
const TOTAL_SECONDS = 8.5;

function html() {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500..700&family=Inter:wght@500;600;700;800&display=block" rel="stylesheet">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html,body { width:${WIDTH}px; height:${HEIGHT}px; overflow:hidden; background:${INK}; }
  body { position:relative; }

  .bg-glow { position:absolute; inset:0;
    background:radial-gradient(70% 45% at 50% 0%, rgba(245,166,35,0.26) 0%, rgba(245,166,35,0.07) 42%, transparent 72%); }
  .bg-dots { position:absolute; inset:0;
    background-image:radial-gradient(rgba(184,194,217,0.22) 1.5px, transparent 1.5px);
    background-size:30px 30px;
    -webkit-mask-image:radial-gradient(60% 55% at 50% 38%, black 0%, transparent 75%);
    mask-image:radial-gradient(60% 55% at 50% 38%, black 0%, transparent 75%); }
  .grain { position:absolute; inset:0; opacity:0.05; background-image:url("${GRAIN}"); }
  .frame { position:absolute; left:28px; right:28px; top:${28 + SAFE_TOP}px; bottom:${28 + SAFE_BOTTOM}px;
    border:1.5px solid rgba(184,194,217,0.16); border-radius:28px; }

  .content { position:relative; height:100%; display:flex; flex-direction:column; align-items:center;
    justify-content:center; padding:${36 + SAFE_TOP}px 54px ${36 + SAFE_BOTTOM}px; }

  .top { display:flex; flex-direction:column; align-items:center; }
  .top-row { display:flex; align-items:center; gap:9px; margin-bottom:18px; opacity:1; }
  .logo-mark { width:26px; height:26px; }
  .logo-text { font-family:Fraunces,serif; color:#fff; font-size:17px; letter-spacing:-0.01em; }
  .logo-sub { margin-left:5px; font-family:Inter,sans-serif; font-size:10px; font-weight:600;
    letter-spacing:0.16em; text-transform:uppercase; color:${MIST_DIM}; }

  h1 { font-family:Fraunces,serif; font-weight:600; color:#fff; text-align:center;
    font-size:64px; line-height:1.06; letter-spacing:-0.02em; max-width:96%; }
  h1 .accent { color:${AMBER}; }

  .sub { font-family:Inter,sans-serif; color:${MIST}; text-align:center; font-size:21px;
    line-height:1.4; max-width:84%; margin-top:15px; }

  .phone-wrap { position:relative; display:inline-flex; flex-shrink:0; margin:32px 0;
    filter: drop-shadow(0 90px 150px rgba(0,0,0,0.55)); }
  .phone-outer { border-radius:70px; padding:14px;
    background:linear-gradient(165deg,#2b3461 0%,#161f44 55%,#0c1330 100%); }
  .phone-inner { position:relative; overflow:hidden; border-radius:56px; background:${INK};
    width:740px; }
  .phone-header { display:flex; align-items:center; gap:19px; padding:42px 31px 23px;
    background:rgba(15,27,61,0.92); }
  .phone-avatar { width:66px; height:66px; border-radius:999px; background:${NAVY_RAISED};
    display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .phone-avatar svg { width:31px; height:31px; }
  .phone-name { color:#fff; font-family:Inter,sans-serif; font-weight:600; font-size:27px; line-height:1.1; }
  .phone-status { display:flex; align-items:center; gap:10px; margin-top:6px; }
  .phone-status .dot { width:12px; height:12px; border-radius:999px; background:${AMBER}; }
  .phone-status span { color:${MIST_DIM}; font-family:Inter,sans-serif; font-size:20px; }
  .phone-body { padding:31px; display:flex; flex-direction:column; gap:19px; min-height:420px; }

  .bubble-row { display:flex; }
  .bubble-row.mine { justify-content:flex-end; }
  .bubble { font-family:Inter,sans-serif; font-size:26px; }
  .bubble.mine { background:${AMBER}; color:${INK}; border-radius:31px 31px 10px 31px;
    padding:19px 27px; font-weight:500; max-width:80%; }
  .bubble.reply { background:${NAVY_RAISED}; color:#fff; border-radius:31px 31px 31px 10px;
    padding:23px 27px; max-width:88%; }
  .bubble.reply .line { display:flex; align-items:center; gap:12px; font-weight:600; }
  .bubble.reply .line svg { width:27px; height:27px; color:${AMBER}; }
  .reminder-card { margin-top:15px; background:rgba(245,166,35,0.12);
    border:1px solid rgba(245,166,35,0.3); border-radius:19px; padding:15px 19px;
    color:${MIST}; font-size:21px; }

  /* Pushed further up/out than the static ad's equivalent numbers: this
     phone card renders taller at this scale, and the original -9%/-13%
     let the badge dip down far enough to cover the end of the customer's
     message bubble. */
  .badge-wrap { position:absolute; top:-15%; right:-18%; }
  .badge { width:260px; height:260px; border-radius:999px; background:${AMBER}; color:${INK};
    display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;
    transform:rotate(-9deg); box-shadow:0 35px 78px -27px rgba(245,166,35,0.65); font-family:Inter,sans-serif; }
  .badge .l1 { font-size:20px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; opacity:0.85; }
  .badge .l2 { font-size:44px; font-weight:800; line-height:1.05; margin-top:4px; }
  .badge .l3 { font-size:18px; font-weight:600; margin-top:4px; }

  .bottom { display:flex; flex-direction:column; align-items:center; margin-top:18px; }
  .cta { display:flex; align-items:center; gap:19px; background:${AMBER}; color:${INK};
    border-radius:999px; padding:31px 58px; font-family:Inter,sans-serif; font-weight:700; font-size:40px;
    box-shadow:0 19px 58px -19px rgba(245,166,35,0.7); }
  .cta svg { width:42px; height:42px; }
  .cta-sub { font-family:Inter,sans-serif; color:${MIST_DIM}; font-size:26px; margin-top:19px; letter-spacing:0.02em; }

  /* ---- animation ---- */
  @keyframes rise { from { opacity:0; transform:translateY(26px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pop   { 0% { opacity:0; transform:scale(0.6) rotate(-9deg); }
                      70% { opacity:1; transform:scale(1.12) rotate(-9deg); }
                      100% { opacity:1; transform:scale(1) rotate(-9deg); } }
  @keyframes bubble-in { from { opacity:0; transform:translateY(16px) scale(0.92); }
                          to { opacity:1; transform:translateY(0) scale(1); } }
  @keyframes cta-pulse { 0%, 100% { box-shadow:0 19px 58px -19px rgba(245,166,35,0.7); transform:scale(1); }
                          50% { box-shadow:0 26px 70px -16px rgba(245,166,35,0.95); transform:scale(1.035); } }

  /*
   * Each rule below uses the "animation" SHORTHAND, which resets every
   * sub-property it does not mention back to its initial value, including
   * animation-fill-mode. That reset applied even though animation-fill-mode
   * was set explicitly on the separate ".anim" rule above, because ".a-*"
   * has equal specificity and comes later in the cascade, so its implicit
   * "fill-mode: none" still won. The effect: every element flashed into
   * view for its 0.6s animation, then silently snapped back to opacity:0
   * forever, which is why earlier renders showed nothing but the logo and
   * an empty phone card at every timestamp checked. Each shorthand below
   * now states timing-function/delay/fill-mode in full so there is nothing
   * left for another rule to reset.
   */
  .anim { opacity:0; }
  .a-headline  { animation: rise 0.6s cubic-bezier(0.22,1,0.36,1) 0.2s both; }
  .a-sub       { animation: rise 0.6s cubic-bezier(0.22,1,0.36,1) 0.9s both; }
  .a-phone     { animation: rise 0.7s cubic-bezier(0.22,1,0.36,1) 1.5s both; }
  .a-bubble1   { animation: bubble-in 0.45s cubic-bezier(0.22,1,0.36,1) 2.3s both; }
  .a-bubble2   { animation: bubble-in 0.45s cubic-bezier(0.22,1,0.36,1) 3.3s both; }
  .a-badge     { animation: pop 0.6s cubic-bezier(0.22,1,0.36,1) 4.3s both; }
  .a-cta       { animation: rise 0.55s cubic-bezier(0.22,1,0.36,1) 5.0s both; }
  /* The pulse starts right as the entrance settles, then loops for the rest
     of the clip — matters for Reels/Stories, which autoloop. */
  .cta-pulsing { animation: cta-pulse 1.8s ease-in-out 5.55s infinite; }
</style></head>
<body>
  <div class="bg-glow"></div>
  <div class="bg-dots"></div>
  <div class="grain"></div>
  <div class="frame"></div>

  <div class="content">
    <div class="top">
      <div class="top-row">
        <div class="logo-mark">${MARK_SVG}</div>
        <div class="logo-text">Lumora<span class="logo-sub">Studio</span></div>
      </div>
      <h1 class="anim a-headline">Never miss a <span class="accent">customer</span> again.</h1>
      <p class="sub anim a-sub">An AI assistant that replies to your WhatsApp in seconds — even at 2am.</p>
    </div>

    <div class="phone-wrap anim a-phone">
      <div class="phone-outer">
        <div class="phone-inner">
          <div class="phone-header">
            <div class="phone-avatar">${MARK_SVG}</div>
            <div>
              <div class="phone-name">Your Business</div>
              <div class="phone-status"><span class="dot"></span><span>Replies instantly</span></div>
            </div>
          </div>
          <div class="phone-body">
            <div class="bubble-row mine anim a-bubble1">
              <div class="bubble mine">Can I come Friday at 3?</div>
            </div>
            <div class="bubble-row anim a-bubble2">
              <div class="bubble reply">
                <div class="line">${CHECK_SVG}<span>Booked &mdash; Friday, 3:00&nbsp;pm</span></div>
                <div class="reminder-card">Reminder sent 24h before. Added to your calendar.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="badge-wrap anim a-badge">
        <div class="badge">
          <div class="l1">Founding<br/>offer</div>
          <div class="l2">50%<br/>OFF</div>
          <div class="l3">setup fee</div>
        </div>
      </div>
    </div>

    <div class="bottom anim a-cta">
      <div class="cta cta-pulsing">${WHATSAPP_SVG}<span>Message us on WhatsApp</span></div>
      <div class="cta-sub">From Rs 5,000/month &middot; Mauritius &middot; English &amp; French</div>
    </div>
  </div>
</body></html>`;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), "lumora-video-"));

  console.log("Recording animation with Playwright...");
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    recordVideo: { dir: tmpDir, size: { width: WIDTH, height: HEIGHT } },
  });
  const page = await context.newPage();
  await page.setContent(html(), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready).catch(() => {});

  // The fonts.ready wait plus Chromium's own startup already burns a little
  // time, so the recording clock effectively starts a beat late relative to
  // the CSS animation-delay values above — in practice this reads as a clean
  // beat of "nothing happening yet" at the very start, which looks
  // intentional rather than like a glitch, so it is left alone.
  await page.waitForTimeout(Math.round(TOTAL_SECONDS * 1000));

  const video = page.video();
  await page.close();
  await context.close();
  await browser.close();

  const webmPath = await video.path();
  console.log(`Recorded: ${webmPath}`);

  // `video.path()` resolves once Playwright has decided where the file will
  // live, not necessarily once the muxer has finished flushing it — reading
  // it from the still-growing file (observed: a correct ~9.4s recording
  // transcoded to a bogus ~14s file) only showed up on content busy enough to
  // make the flush slow (lots of continuous CSS animation), not on the
  // near-static diagnostics used to chase this down. Poll the file size until
  // it stops changing rather than guessing a fixed delay.
  let lastSize = -1;
  for (let i = 0; i < 20; i += 1) {
    const { size } = await stat(webmPath);
    if (size === lastSize && size > 0) break;
    lastSize = size;
    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  const mp4Path = path.join(OUT, "video-never-miss.mp4");
  console.log("Transcoding to H.264 MP4...");
  await run(ffmpegInstaller.path, [
    "-y",
    "-i",
    webmPath,
    "-c:v",
    "libx264",
    "-profile:v",
    "high",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-r",
    "30",
    "-an",
    mp4Path,
  ]);

  await rm(tmpDir, { recursive: true, force: true });

  const { size } = await stat(mp4Path);
  console.log(`\nDone: ${mp4Path}  (${(size / 1024 / 1024).toFixed(1)} MB)`);
}

await main();
