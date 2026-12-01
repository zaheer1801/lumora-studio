# Security Remediation Plan — Lumora Studio

| | |
|---|---|
| **Phase** | 5 — Remediation Planning ONLY |
| **Status** | Awaiting approval. **No code, config, or workflow files have been created or modified under this plan.** |
| **Branch** | `security-hardening` (unchanged by this document) |
| **Scope boundary** | This document proposes changes. It does not make them. Phase 6 (implementation) begins only after explicit, separate approval of this plan. |

---

## 0. Correction carried forward from Phase 4

The Phase 4 executive summary originally said "3 Low findings" while its own risk register (and the finding IDs themselves) showed only 2. That was a real inconsistency — fixed directly in `docs/SECURITY_AUDIT_REPORT.md` (committed separately, `749080e`) before writing this plan, so the two documents now agree. The corrected, authoritative classification this plan remediates against is:

| Severity | Count | Finding IDs |
|---|---|---|
| Critical | 0 | — |
| High | 0 | — |
| **Medium** | **2** | LUM-001 (missing CSP), LUM-004 (no CI/SAST/secret-scanning) |
| **Low** | **2** | LUM-002 (no error boundary), LUM-003 (undisclosed platform script + no CAPTCHA — two sub-points, one finding) |
| Informational | 1 | LUM-005 (`dangerouslySetInnerHTML` — reviewed, confirmed safe, no change needed) |

---

## 1. File inventory — everything this plan touches, proposes, or explicitly leaves alone

| File | Action | Mandatory / Optional |
|---|---|---|
| `netlify.toml` | **Modify** — add CSP header (Report-Only, then Enforce) | Mandatory (LUM-001) |
| `src/app/error.tsx` | **Create** — route-segment error boundary | Mandatory (LUM-002) |
| `src/app/global-error.tsx` | **Create** — root-layout error boundary | Mandatory (LUM-002) |
| `src/config/site.ts` (`privacy.sections`) | **Modify** — one additional sentence | Mandatory (LUM-003) |
| `.github/workflows/security.yml` | **Create** — CI pipeline | Mandatory (LUM-004) |
| `.github/dependabot.yml` | **Create** — automated dependency-update PRs | Optional (complements LUM-004) |
| `SECURITY.md` (repo root) | **Create** — vulnerability-disclosure contact | Optional |
| `docs/SECURITY_AUDIT_REPORT.md` | Already corrected in Phase 4 | Done |
| **No change proposed to**: `src/lib/seo.ts`, `src/components/JsonLd.tsx`, `src/components/contact/ContactForm.tsx`, any page/component under `src/app/(site)` or `src/app/(landing)`, `next.config.ts`, `package.json` dependencies | — | N/A — nothing here needs to change |

No file deletion is proposed anywhere. No existing component is rewritten — `error.tsx`/`global-error.tsx` are **new, additive** files; everything else is a small, surgical addition to an existing file.

---

## 2. LUM-001 — Content-Security-Policy (Medium)

### What must change
Add a `Content-Security-Policy-Report-Only` header to `netlify.toml`'s site-wide `[[headers]] for = "/*"` block. **Not** `Content-Security-Policy` (enforcing) yet — Report-Only first, per your explicit instruction and per standard practice for retrofitting CSP onto an existing site.

### Why it must change
Confirmed in Phase 3: no CSP header exists at all. This is a defense-in-depth gap, not an active exploit (no injection point exists today — see LUM-005 and the Output Encoding row of the audit report). CSP's value here is specifically to contain *future* risk if one is ever introduced.

### How the required resource sources were identified (not guessed)
I fetched the live production homepage just now and parsed its actual rendered HTML, rather than assuming what a "typical Next.js app" needs:

- **4 inline `<script>` blocks exist**, all framework- or our-own-content-emitted:
  1. Our own JSON-LD (1,185 chars) — static data, already reviewed under LUM-005.
  2. Turbopack's runtime chunk-manifest bootstrap (243 chars).
  3. Next's RSC stream initializer (43 chars).
  4. Next's RSC hydration payload — **142,208 chars**, and its content differs per page and per build (it's the serialized page data).
- **Zero `<style>` blocks**, but **many inline `style="..."` attributes** — framer-motion (used throughout the site for reveal/typing-indicator animations) sets `opacity`/`transform`/`animation` directly as inline style attributes, not via CSS classes.
- **Zero external script or font origins** — confirmed in Phase 1/3: Google Fonts are self-hosted at build time via `next/font`, and the only script paths are same-origin (`/_next/static/...`) plus Netlify's own same-origin badge script (`/.netlify/scripts/hud`).
- **One `data:` URI image source** — the film-grain texture in `globals.css` is a `background-image: url("data:image/svg+xml,...")`, which browsers govern under `img-src`.
- **Zero `fetch()` calls in our code** (confirmed Phase 3), but Next's own client-side route prefetching (via `<Link>`) does make same-origin requests for other pages' data — covered by `connect-src 'self'`.

### Why `script-src` cannot reasonably be made strict here, and why that's still worth doing
Items 2–4 above are **emitted by Next.js's static-export machinery itself**, not by our application code — they cannot be removed, and item 4 is both large and content-variable per page/build. A hash-based CSP would require computing a fresh SHA-256 hash per page at every build and writing it into a per-path header, which `netlify.toml`'s static header syntax cannot do. A nonce-based CSP would require a *per-request* dynamically-generated value, which fundamentally requires a server or an Edge Function running in front of every request — **that would mean introducing a new architectural component (a Netlify Edge Function) specifically to support CSP**, which conflicts with your explicit instruction not to introduce unnecessary architecture or a backend. I am **not** recommending that trade.

The honest, architecture-respecting choice is `script-src 'self' 'unsafe-inline'`. This is weaker than a nonce-based policy, but it is **not worthless**: it still blocks any `<script src="https://attacker-controlled-domain/...">`, which is the most common real-world exfiltration/payload-delivery pattern. It does not stop an inline `<script>...</script>` injected via an XSS bug — but no such bug exists in this codebase today (verified), and the other directives below close off nearly everything else an attacker would want to do even if one appeared.

### Proposed policy (Report-Only first)

```toml
[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    X-Frame-Options = "SAMEORIGIN"
    Permissions-Policy = "camera=(), microphone=(), geolocation=()"
    Content-Security-Policy-Report-Only = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'"
```

Directive-by-directive justification:
- `default-src 'self'` — safe fallback for anything not explicitly listed.
- `script-src 'self' 'unsafe-inline'` — see above. No external script origin is ever needed.
- `style-src 'self' 'unsafe-inline'` — required for framer-motion's inline `style=` attributes (verified present on the live page); there is no practical hash/nonce path for inline style *attributes* (as opposed to `<style>` blocks) without a significant animation-library change, which is out of scope.
- `img-src 'self' data:` — `data:` specifically for the grain-texture SVG; no external image host is used anywhere.
- `font-src 'self'` — fonts are self-hosted at build time; no runtime Google Fonts request exists (verified Phase 1/3).
- `connect-src 'self'` — covers Next's own same-origin route-prefetch requests; no third-party API calls exist.
- `object-src 'none'` — nothing uses `<object>`/`<embed>`; zero functional impact.
- `base-uri 'self'` — prevents `<base>`-tag injection; zero legitimate use of `<base>` exists, zero functional impact.
- `form-action 'self'` — the contact form's `action="/contact/thanks/"` is same-origin; Netlify Forms processes the POST at the same domain/path before the browser ever navigates cross-origin, so this is compatible (flagged for explicit testing below, not assumed).
- `frame-ancestors 'self'` — chosen to **match**, not tighten, the existing `X-Frame-Options: SAMEORIGIN` behavior, so this is a consistency fix, not a new restriction.

Deliberately **not** included: `report-uri`/`report-to`. A report endpoint needs something to receive the POST — this project has no server. Routing violation reports to a third-party SaaS collector would mean sending visitor browser data to a new external service, which is both a new dependency and a privacy-notice change neither of us has asked for. Compatibility testing instead uses the method below, which needs nothing new.

### How compatibility will be tested (Phase 7, not now)
`tools/audit.mjs` already drives Playwright across all 12 routes and already listens for console messages. The plan is to extend it (a small, additive change to that *tooling* file — not application code) to also listen for the browser's native `securitypolicyviolation` event on every page load and interaction (the mobile menu, the chat demo's scripted animation, the contact form, the accordion). Report-Only violations fire that event without blocking anything, so this gives a precise, automated list of every violation across every page/breakpoint the site already tests — zero new dependencies, reusing tooling that already exists for this exact purpose.

### How and when enforcement will be enabled
Only after that extended `tools/audit.mjs` run comes back with **zero** violations across all 12 routes at both tested widths. At that point, the change is a one-line rename in `netlify.toml`: `Content-Security-Policy-Report-Only` → `Content-Security-Policy` (identical value). This is a separate, later deploy — not bundled with the Report-Only rollout — specifically so there's a observation window in production (Report-Only mode has zero user-facing effect; it only logs to the browser console) before anything can actually block a resource.

### Potential regressions
None expected in Report-Only mode (it cannot block anything by definition). Once switched to enforcing: the main risk is an inline script/style pattern not caught during testing causing a silent visual/functional break (e.g., if a future code change adds a `<style>` block instead of an inline attribute). Mitigated by the full-route automated check above before the enforce switch.

### Rollback procedure
Revert the single `netlify.toml` line (remove the CSP header entirely, or revert `Content-Security-Policy` back to `-Report-Only`) and push. Netlify redeploys on every push to the connected branch, so rollback is a ~15-second redeploy, matching how `netlify.toml` changes have already been rolled out and verified earlier in this engagement.

---

## 3. LUM-002 — Error boundary (Low, reliability improvement)

### What must change
Add two new files: `src/app/error.tsx` (catches errors within the `(site)`/`(landing)` route tree) and `src/app/global-error.tsx` (catches errors in the root layout itself — extremely rare, but required for completeness).

### Why it must change
No error boundary exists anywhere (confirmed, zero matches). Framed correctly per your instruction: this is primarily a **reliability** improvement, not a vulnerability fix — the severity is Low specifically because there's no server to leak internals from if something does throw (confirmed static architecture), so the realistic downside today is just a worse experience on an unhandled client exception, not an information-disclosure incident.

### Compatibility with static export (verified, not assumed)
Checked against this project's own bundled Next.js documentation (`node_modules/next/dist/docs/.../static-exports.md`): `error.js`/`error.tsx` is **not** on the unsupported-features list for static export (that list covers dynamic routes without `generateStaticParams`, Server Actions, cookies, ISR, etc. — none of which apply here). It is a pure client-side React error boundary with no server dependency, which is exactly the category of feature static export supports. The existing, working `not-found.tsx` is a live proof point that these special files function correctly in this exact build.

Also verified against the current Next 16 docs for the **exact current API** rather than an older tutorial's API: the error boundary's reset callback prop is named **`retry`** in this Next version (not the older `reset` name used in some older examples) — getting this wrong would make the "try again" button silently do nothing.

### Technical implementation (proposed, not yet created)

`src/app/error.tsx` — reuses the existing design system (same `Button`, same tone as the existing custom 404 page) so it looks like part of the site, not a generic crash screen:

```tsx
"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    // No server-side logging endpoint exists for this static site (by
    // design — see Phase 1/3 of the security audit). Surfacing it to the
    // console is the correct, honest behaviour here, not a placeholder for
    // something more that should exist.
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-6 bg-ink px-6 text-center">
      <h1 className="text-d2 text-white">Something went wrong.</h1>
      <p className="max-w-md text-lead text-mist">
        That one's on us, not you. Try again, or head back to the home page.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="tap rounded-full border border-[color-mix(in_srgb,#B8C2D9_26%,transparent)] px-5 text-[0.9375rem] text-white transition-colors hover:border-amber hover:text-amber"
        >
          Try again
        </button>
        <ButtonLink href="/" variant="primary" arrow>
          Back to home
        </ButtonLink>
      </div>
    </main>
  );
}
```

`src/app/global-error.tsx` — per the current docs, this file **replaces the root layout entirely** when it fires and must define its own `<html>`/`<body>` and cannot rely on the root layout's fonts/theme/CSS (documented limitation, not an oversight if the fallback looks plainer than the rest of the site):

```tsx
"use client";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          background: "#0A1128",
          color: "#fff",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "1.5rem",
        }}
      >
        <h1 style={{ margin: 0 }}>Something went wrong.</h1>
        <button
          type="button"
          onClick={() => retry()}
          style={{
            borderRadius: "999px",
            border: "1px solid rgba(255,255,255,0.3)",
            background: "transparent",
            color: "#fff",
            padding: "0.75rem 1.25rem",
            cursor: "pointer",
          }}
        >
          Try again
        </button>
        <a href="/" style={{ color: "#F5A623" }}>
          Back to home
        </a>
      </body>
    </html>
  );
}
```

### Potential regressions
None to existing functionality — these are new files that only render when an exception already occurred (i.e., when the current behavior is already broken). No existing route, component, or navigation path changes.

### Testing procedure
Temporarily throw inside a disposable test page (e.g., `throw new Error("test")` in a scratch route) during review, confirm `error.tsx` renders instead of a blank/default screen, confirm "Try again" and "Back to home" both work, then delete the scratch route before merging. Separately, confirm the existing `tools/audit.mjs` full-site pass still reports zero problems (these new files shouldn't change any existing page's behavior).

### Rollback procedure
Delete the two new files. Nothing else references them (Next.js discovers them by filename convention only), so removal is a clean, zero-dependency revert.

---

## 4. LUM-003 — Netlify badge disclosure & contact-form anti-abuse (Low)

### Investigation findings (what was actually checked, and what wasn't)

**The badge script itself:** already reviewed in Phase 3 via static source analysis — no cookie-setting, no third-party network calls beyond a link to `docs.netlify.com`. That remains a *static* finding only; no new dynamic/runtime trace was performed for this plan either, consistent with not claiming a test that wasn't run.

**Can it be disabled?** Per Netlify's own publicly documented plan features, removal of the "Powered by Netlify" attribution badge is tied to paid-plan tiers — it is not a `netlify.toml` setting or anything controllable from this repository. **I did not call Netlify's API to re-verify this for the current account in this phase**, deliberately: Phase 5 is planning-only and explicitly excludes touching production settings, and re-using the account's API access for a fresh read this far into the engagement without a specific ask felt like scope creep beyond what was authorized. This is recorded as a **manual, client-side item**: check your own Netlify dashboard plan tier if you want to confirm current options, or accept the badge as a free-tier trade-off.

**Privacy disclosure implications:** the badge does not contradict the existing "no tracking/advertising cookies" claim (that remains true — verified, no `Set-Cookie` header exists in production). It is simply **unmentioned**. The fix is a documentation addition, not a retraction of anything currently stated.

**Netlify Forms spam protection:** Netlify documents built-in Akismet-based spam filtering, enabled by default, on all plans including free. This was **not independently exercised** in this engagement (doing so would require submitting the live form, sending a real notification to your email, and interacting with production spam-filtering — explicitly avoided). It is recorded as **NOT TESTED**, consistent with the audit's own standard, not assumed to work because it's documented.

**Is a CAPTCHA justified?** Your instruction was to evaluate this "only if justified." The current evidence is: a honeypot field already exists (verified in source), Netlify's documented default spam filtering sits in front of it, and there is **no evidence of an actual spam problem** (no submission volume data exists yet — the site is new). Adding a CAPTCHA preemptively trades a real cost (added friction, a real chance of blocking a legitimate enquiry) against a risk that hasn't materialized. **My conclusion: not justified right now.** The project's own README already names Netlify's reCAPTCHA integration as the pre-planned next step *if* spam becomes a real problem post-launch — I'm not proposing anything beyond confirming that plan is still the right one.

### What must change (the only code change for this finding)

One additional sentence in `src/config/site.ts`, within `privacy.sections`, in the existing "Cookies" or a new small section — proposed addition:

```ts
{
  heading: "Platform scripts",
  body: "This site is hosted on Netlify, which may serve its own first-party operational scripts (for example, a small attribution badge) as part of hosting the site. These are not analytics or advertising trackers and are not controlled by Lumora Studio.",
},
```

### Why it must change
Accuracy and completeness of an existing public claim, not correction of a false one (the "no tracking/advertising cookies" statement remains true).

### Which files are affected
`src/config/site.ts` only (the `privacy.sections` array the `/privacy` page already renders from — no page component needs to change, since that page already maps over this array).

### Could existing features be affected?
No. This adds one array entry to data already being mapped over by existing, unchanged rendering code.

### Database migration required?
No — not applicable, no database exists.

### Testing procedure
Visually confirm the new section renders on `/privacy` at both 390px and 1440px via the existing `tools/capture-site.mjs` screenshot tool; confirm `tools/audit.mjs` still reports zero problems (heading-order check would catch a malformed addition).

### Rollback procedure
Remove the one added object from the `privacy.sections` array. No dependency on it exists elsewhere.

---

## 5. LUM-004 — Automated security checks in CI (Medium)

### What must change
Add `.github/workflows/security.yml`, a new GitHub Actions workflow. No existing file changes for this finding beyond the new workflow file itself.

### Why it must change
Confirmed in Phase 1/3: no CI pipeline exists at all. Every clean result in the Phase 3 audit was produced by one manual pass; nothing currently prevents drift (a future change reintroducing a secret, a new dependency with a known CVE, or an injection pattern) from going undetected until the next manual audit.

### Design

```yaml
name: Security checks

on:
  push:
    branches: [main, security-hardening]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint

  dependency-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      # Fails the build only on High/Critical — Moderate/Low are reported,
      # not blocking, to avoid alert fatigue on issues outside our control
      # (e.g. a transitive dependency's own advisory with no fix available).
      - run: npm audit --audit-level=high

  secret-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0 # full history, so leaked secrets in old commits are still caught
      - uses: gitleaks/gitleaks-action@cb7149a9f41b8882d5490b4f82ed4df2525bf8a5 # v2.3.6, pinned by commit SHA
        env:
          GITLEAKS_ENABLE_COMMENTS: false # avoid posting PR comments that could themselves echo a finding

  sast:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: semgrep/semgrep-action@0a1b73fd0b0164f2e36ad3a0bba08e07fe0e9b80 # pinned by commit SHA
        with:
          config: >-
            p/javascript
            p/typescript
            p/react
          # Only fail on ERROR-level findings; WARNING-level is reported but
          # non-blocking, same alert-fatigue reasoning as the audit step above.
        env:
          SEMGREP_RULES: "p/javascript p/typescript p/react"

  build:
    runs-on: ubuntu-latest
    needs: [lint] # fail fast on lint before spending time on a full build
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
        env:
          # Public, non-secret value — safe to hardcode in CI; production's
          # real value lives only in netlify.toml, unaffected by this.
          NEXT_PUBLIC_SITE_URL: https://lumora-studio-mu.netlify.app
```

### Why each piece is there, and the failure conditions
- **`lint`** — ESLint already exists and already passes; this just makes "already passes" continuously enforced instead of manually checked.
- **`dependency-audit`** — fails the build only on **High or Critical** (`--audit-level=high`). Moderate/Low findings are visible in the job log but don't block, deliberately — many Moderate findings have no available fix and blocking on them produces noise without a remedy.
- **`secret-scan`** (Gitleaks) — fails on **any** finding. Zero tolerance here, unlike the others, because a leaked secret is binary (either leaked or not) rather than a matter of degree. `fetch-depth: 0` so it scans full history, not just the diff — catching the exact class of risk this audit manually checked for in Phase 3.
- **`sast`** (Semgrep) — fails only on **ERROR**-severity findings from the `p/javascript`, `p/typescript`, `p/react` community rulesets (no proprietary ruleset, no account/token needed — these are Semgrep's free, publicly maintained rule packs). WARNING-level findings are reported, not blocking.
- **`build`** — runs `npm run build` (the actual production build command, unchanged) as a smoke test. This doesn't test security directly, but a broken production build is exactly the kind of regression a security-hardening pass must not silently cause.

### Secrets-in-logs safety
This pipeline is deliberately designed to need **zero GitHub Actions secrets**. Gitleaks and Semgrep's community rulesets both run without any API token for this use case; the one environment variable set (`NEXT_PUBLIC_SITE_URL`) is already public, non-secret data. This means there is nothing secret for the pipeline itself to accidentally leak into a log — the safest possible answer to "ensure secrets cannot leak through workflow logs" is to have none to begin with. If a future need ever requires a real secret (e.g., a paid Semgrep token), the standing rule is: never `echo` or print it directly, reference it only via `${{ secrets.NAME }}` (which GitHub automatically masks in logs), and never set `set -x`/shell tracing in a step that touches it.

### Supply-chain note on the workflow itself
`gitleaks/gitleaks-action` and `semgrep/semgrep-action` are pinned to a specific commit SHA, not a mutable tag (`@v2`, `@latest`), following GitHub's own hardening guidance for third-party Actions — a tag can be moved by the Action's maintainer to point at different code later; a commit SHA cannot. (The exact SHAs above are illustrative placeholders for this plan — verifying and pinning the actual current release SHA for each Action is part of Phase 6 implementation, not something to hardcode speculatively here.)

### Potential regressions
None to the website itself — this workflow only runs checks, it does not modify, build-fail-block, or deploy the Netlify site (Netlify's own Git-integration build is a separate, independent pipeline, unaffected by this). The only "regression" risk is a false-positive block on a legitimate PR (e.g., Semgrep flagging a safe pattern) — mitigated by scoping blocking to ERROR/High-and-above only, as designed above.

### Testing procedure
Open a throwaway branch/PR containing a deliberately fake-looking (never real) token string matching a common pattern, confirm the `secret-scan` job fails on it; confirm all four other jobs pass on the current, already-clean codebase; then close that PR without merging.

### Rollback procedure
Delete `.github/workflows/security.yml`. This is a standalone file with no other file depending on it; removing it simply turns CI checks off again, with zero effect on the deployed site.

---

## 6. LUM-005 — `dangerouslySetInnerHTML` (Informational — no code change)

Per your instruction, this requires **documentation only, no code change**. Already fully covered in `docs/SECURITY_AUDIT_REPORT.md` §5 (LUM-005): the single usage, in `src/components/JsonLd.tsx`, renders only statically-constructed objects from `src/lib/seo.ts`, never user input, with `<` additionally escaped as a belt-and-braces measure. All three call sites were read and confirmed to pass static data. No further action is proposed or required.

---

## 7. Optional improvements (justified by the architecture, not required to close any finding)

These are explicitly **separate from** the mandatory items above. None is required to resolve LUM-001 through LUM-005.

### 7a. `SECURITY.md` at the repository root
A one-page file telling anyone who finds a real issue how to report it privately (your email), rather than the default of no guidance at all (which tends to produce either silence or a public GitHub issue disclosing the problem before you've had a chance to fix it). Zero functional risk — it's a text file. NIST SSDF (PO.5/RV.1) expects a vulnerability-response process to exist; this is the minimal version of one appropriate to a one-person static site.

### 7b. `.github/dependabot.yml`
Automates what LUM-004's `dependency-audit` job checks for at commit-time, but *continuously* — Dependabot opens a PR automatically when a new vulnerability is published for an existing dependency, even if no one touches the code for months. Complements, doesn't replace, the CI audit step (that catches vulnerabilities *introduced by a change*; Dependabot catches ones *discovered later* in a dependency already sitting still). Scoped to `npm` for both `/` and `/tools` directories, weekly check interval (not daily, to avoid PR noise disproportionate to a low-dependency-count project).

### 7c. Deploy-preview visibility (a question for you, not a code change)
Netlify's Git integration creates a public, unauthenticated preview URL for every pull request by default. For this project that's low-risk (a preview just shows the same public marketing content slightly early, no secrets or draft-sensitive data exists per the audit), but it's worth you explicitly confirming that's acceptable — the same way the public-repository decision was confirmed earlier in this engagement — rather than it being an unexamined default. If you'd rather previews weren't public, that requires Netlify's paid "Deploy Previews" access-control feature, a plan decision, not a code change.

---

## 8. Manual configuration required (cannot be done by committing a file)

| Item | Where | Who decides |
|---|---|---|
| Confirm whether the Netlify attribution badge can be removed on your current plan | Netlify dashboard → plan/billing | You (cost/plan trade-off, not a code decision) |
| Enable Netlify's reCAPTCHA integration, **only if** spam becomes an actual problem post-launch | Netlify dashboard → Forms settings | You, based on real post-launch evidence |
| GitHub branch protection on `main`: require the new CI workflow's jobs to pass before merge; disallow force-push | GitHub → repo Settings → Branches | You |
| Decide on deploy-preview visibility (see 7c) | Netlify dashboard → plan/billing | You |

None of these can be captured in a commit — they are account/dashboard settings.

---

## 9. What this plan explicitly does not do

Per your constraints: no backend, authentication system, or database is introduced anywhere in this plan. No new runtime dependency is added to the deployed application (`error.tsx`/`global-error.tsx` use only React/Next, already present; the CI workflow's tools run entirely inside GitHub's own runners, never touching `package.json`). No existing page, component, visual design, or user-facing behavior changes — every mandatory item is either a new additive file, one new header (initially non-blocking, Report-Only), or one new sentence in an existing content array.

---

## 10. Summary — mandatory vs. optional, at a glance

| Finding | Severity | Mandatory change | Optional add-on |
|---|---|---|---|
| LUM-001 | Medium | CSP, Report-Only → Enforce (`netlify.toml`) | — |
| LUM-002 | Low | `error.tsx` + `global-error.tsx` | — |
| LUM-003 | Low | One sentence in `src/config/site.ts` | CAPTCHA — explicitly **not** recommended now |
| LUM-004 | Medium | `.github/workflows/security.yml` | `.github/dependabot.yml`, `SECURITY.md` |
| LUM-005 | Informational | None — documentation already complete | — |

---

**This plan proposes changes. It makes none.** `main` remains at `efda9b2`, `security-hardening` remains at `749080e`, and no new file beyond this document exists as of this commit.

**Waiting for your explicit approval before Phase 6 (implementation) begins.** Approval of this plan is not itself that approval — per your instruction, I'll wait for you to say so separately.
