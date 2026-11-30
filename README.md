# Lumora Studio — website & ad landing page

The official site for **Lumora Studio**, Vacoas, Mauritius: premium websites, AI
chatbots and AI booking assistants. Next.js (App Router) + TypeScript + Tailwind
CSS v4, exported as a fully static site and published by Netlify.

The site is the sales proof, so the quality bar is the product.

---

## 1. Running it

Windows PowerShell blocks `npm.ps1`, so use **`npm.cmd`** in PowerShell. In Git
Bash or on macOS/Linux, plain `npm` is fine.

```powershell
npm.cmd install        # once
npm.cmd run dev        # http://localhost:3000
```

Other scripts:

| Command | What it does |
|---|---|
| `npm.cmd run build` | Production build → static site in `out/` |
| `npm.cmd run preview` | Serves that build at http://127.0.0.1:4173, same as Netlify would |
| `npm.cmd run todo` | Lists every `TODO(zaheer)` still outstanding |
| `npm.cmd run lint` | ESLint |

The dev-only tooling (screenshots, the page audit, Lighthouse) lives in
`tools/` with its **own** `package.json`, so Netlify never installs it. See
section 6.

---

## 2. Editing the content

**Everything the site says lives in one file: [`src/config/site.ts`](src/config/site.ts).**

Prices, the phone number, the portfolio entries, the FAQ, the chat-demo script,
the privacy notice — all of it. Components read from that file and nothing is
hard-coded anywhere else. Change it there, save, and every page that uses it
updates.

The main sections of that file:

| Export | Controls |
|---|---|
| `site` | Name, tagline, meta description |
| `contact` | Phone, WhatsApp, email, Instagram, location, reply time |
| `waMessages` | The message each WhatsApp button pre-fills |
| `nav` | The navbar and footer links |
| `services` | The three services, in full |
| `pricing` | Plan cards, the bundle table, the founding-client offer |
| `processSteps` | The four "how it works" steps |
| `security` | The data & security section |
| `founder` | Zaheer's story, credentials and values |
| `projects` | The Altivue and Noria case studies, including screenshots |
| `faq` | The pricing-page accordion |
| `chatDemo` | The scripted conversation and the suggested-question chips |
| `landing` | The `/ai` ad landing page |
| `privacy` | The privacy notice |

### Things to be careful about

- **Honesty.** There are no testimonials, client counts, logos, review stars or
  awards anywhere on this site, because Lumora Studio has not earned any yet.
  Where social proof would normally go there is the real portfolio and the
  founding-client offer. Please keep it that way until there is something true
  to put there.
- **No BRN.** The business registration number appears nowhere, including in the
  structured data. Add it when it comes through.
- **The portfolio is labelled honestly.** Altivue and Noria are both described on
  their cards and case-study pages as Zaheer's own brands rather than paying
  clients. If that changes, change the `tag` and `honesty` fields.
- **Never amber text on a light background.** Amber on paper measures 1.89:1,
  which fails accessibility. Use `text-amber-ink` on light sections (5.29:1) and
  keep amber as a fill behind dark text. The measured ratios are listed at the
  top of `src/app/globals.css`.
- **The chat demo is a scripted front-end animation.** There is no API call and
  no key anywhere in the browser. It is labelled "Live demo" on the page.

---

## 3. Deploying (Netlify, via Git)

Deployment is through Netlify's **Git integration** — not `netlify deploy` from
the CLI. Push to the default branch and Netlify rebuilds and publishes.

**One-time setup:**

1. Push this repo to GitHub (or GitLab / Bitbucket).
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
3. Netlify reads [`netlify.toml`](netlify.toml), so the build command
   (`npm run build`) and publish directory (`out`) are already correct — just
   confirm them.
4. **The domain lives in `netlify.toml`, not the dashboard.** Set
   `NEXT_PUBLIC_SITE_URL` under `[build.environment]` in that file — it
   drives the canonical URLs, `sitemap.xml`, `robots.txt` and the Open Graph
   tags. This is deliberate, not a style choice: a value set here always wins
   over the same key set through Netlify's UI or API, so setting it in the
   dashboard instead would silently do nothing. Update it, commit, push —
   Netlify rebuilds with the new value. It currently points at the live
   Netlify subdomain rather than a placeholder that resolves nowhere; change
   it to the final custom domain once one is attached.
5. **Domain management** → add the domain and let Netlify issue the certificate.

After that, every `git push` to the default branch deploys. Pull requests get
their own preview URL automatically.

`netlify.toml` also sets a one-year immutable cache on `/_next/static/*` (safe —
those filenames are content-hashed) and a few security headers.

---

## 4. The contact form (Netlify Forms)

The enquiry form on `/contact` is a plain HTML form that POSTs to Netlify. It
works with JavaScript switched off.

**How submissions reach your email:**

1. Deploy once. During the build Netlify scans the exported HTML, finds the form
   (it is marked `data-netlify="true"` with `name="contact"`) and registers it.
2. In Netlify: **Site configuration → Forms** — a form called **contact** should
   appear after that first deploy. If it is not there, the build did not find
   it; check that `out/contact/index.html` still contains `data-netlify="true"`.
3. **Forms → Form notifications → Add notification → Email notification.**
   Put `zaheer1801@gmail.com` in, and pick the `contact` form.
4. Submissions then arrive by email *and* are stored in the Netlify dashboard
   under Forms, so nothing is lost if an email bounces.

Also built in:

- A honeypot field (`bot-field`) that catches most spam bots for free. Turn on
  Netlify's reCAPTCHA as well if spam ever becomes a problem.
- On success the visitor lands on `/contact/thanks/`, a branded page rather than
  Netlify's default. It is `noindex`.
- **Send via WhatsApp** and **Send via email** buttons, which take whatever has
  been typed into the form and compose a message from it. Nothing is sent
  anywhere without the visitor pressing send.

Free Netlify plans include 100 form submissions a month.

---

## 5. How the site is put together

```
src/
  config/site.ts        all content, single source of truth
  app/
    layout.tsx          <html>, fonts, base metadata
    (site)/             the main site — navbar, footer, WhatsApp button
      page.tsx          home
      work/, services/, pricing/, about/, contact/, privacy/
    (landing)/          the ad landing page — no main nav, own sticky CTA
      ai/page.tsx
    not-found.tsx       custom 404
    sitemap.ts          sitemap.xml
    robots.ts           robots.txt
    icon.svg            favicon / app icon
  components/
    brand/              the mark and wordmark
    layout/             navbar, footer, floating WhatsApp button
    sections/           the reusable page bands
    demo/ChatDemo.tsx   the scripted assistant demo
    ui/                 buttons, sections, accordion, device frames, icons
  lib/seo.ts            per-page metadata and JSON-LD
public/
  work/                 portfolio screenshots (WebP)
  team/zaheer.jpg       portrait — PLACEHOLDER, replace this
  og.png                1200×630 social card
tools/                  dev-only tooling, separate package.json
```

The two **route groups** matter: `(site)` carries the navbar, footer and
floating WhatsApp button, while `(landing)` deliberately carries none of them —
so `/ai`, which is the destination for paid ads, ships no navigation and gives a
visitor exactly one thing to do.

### Type

Fraunces (display) + Inter (everything else), self-hosted by `next/font` with
`display: swap`, so there are no external font requests. The reasoning is in a
comment at the top of `src/app/layout.tsx`.

### One thing worth knowing about the build

`npm run build` is `next build` followed by `node tools/fix-prefetch-payloads.mjs`.
That second step works around a bug in Next.js 16.4.6's static export: it writes
route-prefetch payloads to `__next.<segment>/__PAGE__.txt` but the browser asks
for `__next.<segment>.__PAGE__.txt`, so every prefetch 404s on a static host.
The script copies each payload to the flat name the browser actually requests.
It uses only Node builtins, so it runs fine on Netlify. Delete it once Next
fixes the export — `node tools/audit.mjs` will tell you, because it fails on any
console error. The full explanation is in the script's header.

---

## 6. Checking your work

The tooling lives in `tools/` and installs separately, so it never slows a
Netlify build:

```powershell
cd tools
npm.cmd install
npx.cmd playwright install chromium   # once
npm.cmd install --no-save lighthouse  # only if you want Lighthouse
cd ..
```

Then, after `npm.cmd run build`:

```powershell
node tools/audit.mjs              # accessibility + links + console errors
node tools/capture-site.mjs       # screenshots of every page, 390 and 1440
node tools/lighthouse.mjs         # Lighthouse (mobile) on / and /ai
node tools/capture-portfolio.mjs  # re-shoot the Altivue and Noria screenshots
node tools/brand-assets.mjs       # regenerate og.png, favicon, apple icon
```

`audit.mjs` is the useful one. It serves the real `out/` directory the way
Netlify would and checks every page for: console errors and failed requests,
horizontal scrolling at 360/390/768/1024/1440, exactly one `<h1>`, heading
order, missing alt text, links and buttons with no accessible name, tap targets
under 44px, leftover placeholder text, and that every internal link plus both
live portfolio URLs still resolve. It exits non-zero if anything fails.

Screenshots land in `screenshots/`, Lighthouse reports in
`screenshots/lighthouse/`. That folder is **git-ignored** — it is about 30 MB of
full-page PNGs, and Netlify clones this repo on every build. The files are on
disk for you to look through; regenerate them any time with the two commands
above.

---

## 7. Still to fill in

Run `npm.cmd run todo` for the live list. At the time of writing:

1. **The real photo.** `public/team/zaheer.jpg` is an on-brand placeholder that
   says "photo to come" on its face — deliberately not a stock photo and not an
   AI-generated face. Drop a real portrait in at the same path, ideally portrait
   orientation around 880×1100 or larger.
2. **Website prices.** Currently "Quote on request" everywhere. Set them in
   `services[0].priceLine` and `pricing.plans[2]` if you want them published.
3. **The reply-time promise.** `contact.replyTime` currently says "Typical reply
   within 24 hours". It appears on the contact page and in the closing CTA.
4. **The final domain.** Set `NEXT_PUBLIC_SITE_URL` in Netlify once it is
   decided.
5. **The BRN**, when it comes through — it is deliberately absent everywhere.
