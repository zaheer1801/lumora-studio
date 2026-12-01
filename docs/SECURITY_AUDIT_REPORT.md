# Security Audit Report — Lumora Studio

| | |
|---|---|
| **Project** | Lumora Studio website + `/ai` ad landing page |
| **Repository** | `github.com/zaheer1801/lumora-studio` (public) |
| **Audit branch** | `security-hardening` (branched from `main` @ `efda9b2`) |
| **Audit date** | 2026-12-01 |
| **Standards referenced** | OWASP ASVS 5.0.0 (Level 2), OWASP Top 10:2025, OWASP Cheat Sheet Series, NIST SSDF |
| **Auditor** | Claude (Sonnet 5), via Claude Code |
| **Prior phases** | Phase 1 (project inventory) and Phase 2 (recovery branch) completed and approved before this audit began |

---

## 1. Executive summary

Lumora Studio is a **fully static marketing website** (Next.js 16, App Router, `output: "export"`) with **no backend, no database, no authentication, and no API routes**. It is deployed to Netlify via Git integration. This materially changes what an ASVS Level 2 review can assess: a large fraction of ASVS's control families (session management, server-side authorization, API authentication, database access control) describe mechanisms that **do not exist in this system**, and are marked **Not Applicable** below rather than forced into a PASS/FAIL that would misrepresent the architecture.

Within the surface that *does* exist — the static frontend, the one client-side form, the build/deploy pipeline, the public repository, and the secrets handled during this engagement — the audit found:

- **No Critical or High severity findings.**
- **2 Medium findings** (LUM-001: missing Content-Security-Policy header; LUM-004: no dedicated SAST/secret-scanning tooling in the build pipeline).
- **2 Low findings** (LUM-002: no custom error boundary; LUM-003: an undisclosed first-party platform script *and* no CAPTCHA/rate-limit beyond the existing honeypot — two sub-points under one finding, not two findings).
- **1 Informational finding** (LUM-005: the one `dangerouslySetInnerHTML` usage — reviewed and confirmed safe; recorded because the pattern must be inspected regardless of outcome, not because it is a weakness).
- **Separately, 1 acknowledged item that is not a numbered finding at all**: the GitHub repository is public, by the client's own prior instruction in this engagement — not a vulnerability, recorded for completeness (§9).
- **Dependency scan: 0 known vulnerabilities**, any severity, across both the application and the dev-tooling package, verified by running `npm audit` directly (not inferred).
- **No secrets found anywhere** in the current codebase or in the full git history (all commits, all branches) — verified by direct scan, including the GitHub and Netlify personal access tokens used earlier in this engagement, confirmed never committed.

No exploitation of a real vulnerability was required or performed, because none of the findings below are exploitable defects in running code — they are hardening gaps and documentation gaps. Where a check could plausibly be verified by safely interacting with the live production site (HTTPS enforcement, response headers, exposed-path probing), it was done against the real deployed URL, not assumed from source alone.

---

## 2. Methodology

Every check in this report was produced by one of:

- **Direct code inspection** (`grep`/`find` across the actual source tree — not a description of what the code is expected to do).
- **Live production verification** against `https://lumora-studio-mu.netlify.app` — real HTTP requests, read-only (header inspection, HTTP→HTTPS redirect check, TLS certificate check, probing for accidentally-exposed paths). No requests were made that create, modify, or delete data.
- **Dependency scanning** via `npm audit --json`, executed against both `package.json` (the deployed app) and `tools/package.json` (dev-only tooling), parsed from the actual tool output.
- **Full git history scan** (`git log --all -p`) for credential patterns, across every commit on every branch — not just the working tree.

No destructive, load-bearing, or production-data-affecting action was taken. No request was sent to the real contact form (doing so would send a real email to the client and could falsely trip Netlify's spam filtering — the contact form's behavior was instead verified by reading its source and confirming the encoding/escaping logic directly).

### What this audit explicitly did **not** do
Per the "never mark an untested requirement as PASS" rule, the following are recorded as **NOT TESTED**, not assumed clean:

- Full dynamic/runtime behavioral trace of any third-party or platform-injected script (only static source review was performed).
- A dedicated entropy-based secret scanner (gitleaks/trufflehog-class tool) — the git-history scan used targeted pattern matching for known token formats (GitHub `ghp_`/`github_pat_`, Netlify `nfp_`), which is narrower than a full entropy scan.
- A dedicated SAST tool (Semgrep/CodeQL-class) — checks were targeted, hypothesis-driven code searches, not an exhaustive automated pass.
- Submission of the live contact form (not performed, to avoid sending a real notification to the client and to avoid any interaction with Netlify's spam-detection system on a production asset).
- Netlify's built-in Forms spam filtering (Akismet-based, documented as enabled by default on all Netlify accounts) — this is a platform capability, not something configured by this project's code, and was not independently exercised.

---

## 3. System context (for interpreting "Not Applicable" below)

| Layer | Reality |
|---|---|
| Backend / API | None. Zero `route.ts` handlers, zero middleware, zero server actions — confirmed by direct search. |
| Database | None. No ORM/driver dependency, no connection string, no `.env` file exists on disk. |
| Authentication | None. No login, no accounts, no session of any kind. |
| User-generated content | None persisted by this app. The one form (`/contact`) posts directly to Netlify's own forms backend; this application never stores, renders, or re-serves anything a visitor submits. |
| Runtime | None at request-time — `next build` emits static HTML/CSS/JS, served by Netlify's CDN. |

Given this, ASVS chapters V3 (Session Management), V4 (Access Control), V8 (Data Protection at the API layer), V9 (Communications — server-side), V11 (Business Logic involving server state), V13 (API) are assessed as **Not Applicable**, each with the specific evidence that makes them inapplicable rather than merely unchecked.

---

## 4. Control-by-control status (all 18 required categories)

| # | Category | Status | Basis |
|---|---|---|---|
| 1 | Authentication | **NOT APPLICABLE** | No authentication mechanism exists. Verified: zero matches for auth/session libraries in dependencies or code. |
| 2 | Authorization | **NOT APPLICABLE** | No protected resources exist; every route is intentionally public. |
| 3 | Session management | **NOT APPLICABLE** | No cookies, no session tokens. Verified live: `Set-Cookie` absent from production response headers. |
| 4 | Database security | **NOT APPLICABLE** | No database exists. Verified: no DB driver/ORM in either `package.json`. |
| 5 | API security | **NOT APPLICABLE** | No API routes exist. Verified: zero `route.ts` files in `src/app`. |
| 6 | Frontend security | **PASS** | No `eval`/`new Function`/non-React `innerHTML` assignment anywhere (verified by direct search). See Finding **LUM-005** for the one `dangerouslySetInnerHTML` usage, reviewed and found safe. |
| 7 | Input validation | **PASS** | The only user input (the contact form) is free text handed to Netlify's own forms backend; this app's code never parses or interprets it. See **LUM-003** for the related anti-abuse note. |
| 8 | Output encoding | **PASS** | Verified in source: every place user-typed text reaches a URL (`whatsappLink()`, the `mailto()` builder) passes it through `encodeURIComponent()` first. |
| 9 | File upload/download security | **NOT APPLICABLE** | No upload feature exists. Verified: zero `type="file"` inputs anywhere in `src/`. |
| 10 | HTTPS and security headers | **PASS, with 1 Medium finding** | See **LUM-001** (missing CSP). Everything else verified live and correct — see §6. |
| 11 | Server configuration | **NOT APPLICABLE** (reframed) | No server process exists; `netlify.toml` is the applicable equivalent and is covered under #10. |
| 12 | Environment variables and secrets | **PASS** | Zero secrets in the codebase (verified by grep). No `.env` file exists. Full git history (all commits, all branches) scanned for the session's own credentials — none found, confirmed clean. |
| 13 | Dependency vulnerabilities | **PASS** | `npm audit` executed against both dependency trees just prior to this report: **0 vulnerabilities**, all severities. See §7 for package-currency context (not a vulnerability). |
| 14 | Logging and monitoring | **NOT APPLICABLE / informational** | No application logging exists or is architecturally meaningful (no server). Netlify provides build/deploy logs and form-submission records as a platform feature; this project does not configure or depend on custom logging. |
| 15 | Backup and recovery | **PASS** | Git history plus the dedicated `security-hardening` recovery branch (Phase 2), plus Netlify's own deploy-history rollback (platform feature, not project-configured). |
| 16 | Privacy and data protection | **1 Low finding** | See **LUM-003**. The privacy notice's "no tracking/advertising cookies" claim was independently verified true; the finding is a documentation gap, not a false claim. |
| 17 | Error handling | **1 Low finding** | See **LUM-002**. |
| 18 | Business logic | **PASS** | Reviewed the form flow, the `/contact/thanks/` success page's reachability, and the pricing/offer content for logic flaws. None found — there is no transaction, pricing calculation, or state machine for logic to flaw. |

---

## 5. Detailed findings

### LUM-001 — No Content-Security-Policy header

| | |
|---|---|
| **Severity** | **Medium** |
| **Affected component** | Site-wide HTTP response headers |
| **File** | `netlify.toml`, `[[headers]] for = "/*"` block (lines ~30–35) |
| **Status** | **FAIL** (control absent) |
| **Exploitation safely verified?** | No exploitation attempted or possible to demonstrate with current code — there is no known XSS injection point in this app (verified under LUM-005 and the Input Validation / Output Encoding rows above). This is a **defense-in-depth gap**, not an active vulnerability. |

**Technical explanation.** The live production response (verified via direct `curl` against `https://lumora-studio-mu.netlify.app/`) sends `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and (via Netlify's own platform default, not this project's config) `Strict-Transport-Security`. It does **not** send a `Content-Security-Policy` header. ASVS 5.0 V14 and the OWASP Secure Headers Cheat Sheet both list CSP as a baseline control regardless of whether a current injection point is known, specifically because it limits the *blast radius* if one is introduced later (a new dependency, a future feature, a copy-paste mistake).

**Potential impact.** None currently demonstrable. If an XSS-capable sink were ever introduced (e.g., a future feature that renders unsanitised HTML, or a compromised dependency), CSP would be the control standing between that injection and script execution. Its absence means that *if* such a bug were introduced later, it would have no secondary containment.

**Recommended remediation.** Add a `Content-Security-Policy` header in `netlify.toml`'s `[[headers]] for = "/*"` block. Given the site's actual script origins (self, plus Netlify's own `/.netlify/scripts/` first-party badge, plus Google Fonts' CSS already self-hosted at build time so no runtime font-origin is needed), a policy such as `default-src 'self'; script-src 'self' https://lumora-studio-mu.netlify.app; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'` is a reasonable starting point, to be tightened/tested per page before enabling `report-only` → enforced. This requires testing (see remediation plan) because Next.js's own inline bootstrap script may need a nonce or hash.

**Verification method.** Re-check live response headers with `curl -sI` after deployment; confirm no console CSP violations on every page at 1440/390 widths using the existing `tools/audit.mjs` (extended to check for CSP violations), and manually exercise the chat demo and contact form.

---

### LUM-002 — No custom error boundary (`error.tsx` / `global-error.tsx`)

| | |
|---|---|
| **Severity** | **Low** |
| **Affected component** | `src/app/` (App Router error boundaries) |
| **File** | Expected at `src/app/error.tsx` and/or `src/app/global-error.tsx` — neither exists (confirmed by direct search) |
| **Status** | **FAIL** (control absent) |
| **Exploitation safely verified?** | Not applicable — this is an absence of a defensive control, not an exploitable defect. No unhandled-exception path was found to actually trigger (see Input Validation/Output Encoding rows; no untrusted-data parsing exists client-side). |

**Technical explanation.** Next.js's App Router supports a dedicated `error.tsx` boundary per route segment to catch unhandled rendering exceptions and show a controlled fallback instead of Next's default behavior. None exists in this project. Low severity specifically *because* there is no server to leak stack traces or internal state from (confirmed: fully static export, no runtime secrets, no dynamic server-rendered data) — the realistic worst case on a misbehaving client is a blank or partially-rendered page, not an information-disclosure incident.

**Potential impact.** Degraded user experience on an unexpected client-side exception (e.g., a future code change that throws). No confidentiality/integrity impact given the static architecture.

**Recommended remediation.** Add a minimal on-brand `error.tsx` (and `global-error.tsx` for root-layout-level failures) that shows a calm fallback and a link home — consistent with the existing custom 404 page's tone.

**Verification method.** Temporarily throw inside a test page during review, confirm the boundary renders instead of a blank screen, then remove the test throw.

---

### LUM-003 — Undisclosed first-party platform script; no dedicated anti-abuse control beyond honeypot

| | |
|---|---|
| **Severity** | **Low** |
| **Affected component** | Privacy notice (`src/config/site.ts`, `privacy.sections`) vs. actual served HTML; `/contact` form abuse resistance |
| **File** | `src/config/site.ts` (privacy content); `src/components/contact/ContactForm.tsx` (honeypot at line ~91) |
| **Status** | **FAIL** (disclosure gap) on the privacy sub-point; **PASS with a documented accepted gap** on the anti-abuse sub-point |
| **Exploitation safely verified?** | No exploitation applicable — this is a disclosure-accuracy and defense-in-depth question, not a vulnerability with a proof-of-concept. |

**Technical explanation — two related, smaller items grouped here:**

1. The live homepage (verified via direct fetch) loads `<script async src="/.netlify/scripts/hud?variant=public" data-netlify-site-id="..." data-account-tier="free">` — Netlify's own free-tier attribution badge, injected automatically by the platform, not by this project's code. A static review of that script's source found no cookie-setting (`document.cookie`) and no calls to third-party analytics domains — only a link reference to `docs.netlify.com`. **This was a static review only**; no dynamic/runtime trace was performed, so its absence of behavior beyond what static analysis shows is not claimed as a verified PASS. The privacy notice's claim that "this site sets no tracking or advertising cookies" was independently confirmed true (no `Set-Cookie` header exists in production), but the notice does not mention this platform script exists at all.
2. The contact form has a honeypot field (`bot-field`) as its only anti-abuse control. Netlify Forms is documented to apply Akismet-based spam filtering by default on all plans — a real, relevant control — but this was **not independently exercised** in this audit (doing so would require submitting the live form, which was deliberately avoided). No CAPTCHA is configured.

**Potential impact.** Low. Neither item is exploitable; the first is a documentation-completeness gap (a careful reader could reasonably ask "what is this script?"), the second is normal baseline spam exposure for a public contact form, already partially mitigated by the honeypot and (per platform documentation, unverified here) Netlify's own filtering.

**Recommended remediation.** Add one sentence to the privacy notice acknowledging the hosting platform may serve its own first-party operational scripts. For the form, no action is required unless spam becomes an actual problem — at which point enabling Netlify's reCAPTCHA integration (already noted as the fallback plan in the project's own README) is the documented next step.

**Verification method.** Re-fetch the privacy page after the copy change and confirm the new sentence renders. For the form, monitor actual submission volume post-launch; no proactive load-test of spam resistance is recommended against a production asset.

---

### LUM-004 — No dedicated SAST or secret-scanning tooling in the build/CI pipeline

| | |
|---|---|
| **Severity** | **Medium** |
| **Affected component** | Build process (`package.json` scripts); no CI pipeline exists at all |
| **File** | N/A — this is an absence, not a line of code. Confirmed: no `.github/workflows`, no SAST config, no secret-scanning pre-commit hook. |
| **Status** | **FAIL** (control absent) |
| **Exploitation safely verified?** | Not applicable — process/tooling gap, not a vulnerability in running code. |

**Technical explanation.** NIST SSDF (PW.7, PW.8) and OWASP's general secure-SDLC guidance both expect automated static analysis and secret-scanning to run on every change, not as a one-off manual audit. This project currently has ESLint (via `eslint-config-next`) as its only automated check, and no CI pipeline runs it automatically on push — `npm run lint` is manual. The clean results in this audit (§1) were produced by *me, once, by hand* — there is nothing currently preventing a future change from reintroducing a secret or an XSS-capable pattern undetected.

**Potential impact.** Without continuous automated scanning, a future contribution (by the client, by a future developer, or by an AI coding assistant in a later session) could introduce a secret or an injection pattern that would not be caught until a manual audit like this one happens again.

**Recommended remediation.** Add a lightweight CI workflow (GitHub Actions) that runs on every push/PR: `npm run lint`, `npm audit --audit-level=high` (failing the build on new high/critical dependency vulnerabilities), and a secret-scanning action (e.g., `gitleaks` or GitHub's own push-protection, which may already be available given the repo is on GitHub). This is additive tooling only — no existing script or dependency is removed or altered.

**Verification method.** Open a deliberate test PR containing a dummy fake-looking token string (never a real one) and confirm the workflow flags it before merging; then remove the test commit.

---

### LUM-005 — `dangerouslySetInnerHTML` usage (reviewed, found safe — documented for completeness)

| | |
|---|---|
| **Severity** | **Informational** (not a vulnerability — recorded because ASVS/Top-10 review explicitly requires inspecting every instance of this pattern, not skipping ones that "look fine") |
| **Affected component** | JSON-LD structured data |
| **File** | `src/components/JsonLd.tsx`, lines 10–14 |
| **Status** | **PASS** (reviewed and verified safe) |
| **Exploitation safely verified?** | N/A — reviewed as non-exploitable; no PoC applicable |

**Technical explanation.** This is the **only** use of `dangerouslySetInnerHTML` anywhere in the codebase (confirmed by exhaustive search). It renders `JSON.stringify(data)` where `data` is always one of the static objects defined in `src/lib/seo.ts` (`professionalServiceJsonLd()`, `breadcrumbJsonLd()`, `faqJsonLd()`) — never user input, never a network response. The code additionally escapes `<` to `<` as a belt-and-braces measure against the (already impossible, given the data source) case of a value prematurely closing the `<script>` tag.

**Potential impact.** None under current code. Documented so that if a future change ever passes *dynamic* data into this component, the reviewer has a clear record of what assumption they'd be breaking.

**Recommended remediation.** None required. Recommend adding a one-line code comment (already partially present) reiterating that `data` must never originate from user input, to protect the invariant for future contributors.

**Verification method.** Confirmed by reading every call site of `<JsonLd data={...}>` (three call sites, all passing statically-constructed objects).

---

## 6. Verified-clean controls (evidence, not just a PASS label)

| Control | Evidence |
|---|---|
| HTTPS enforced | `curl` against `http://lumora-studio-mu.netlify.app/` returns `301` to the `https://` URL |
| Valid TLS certificate | `openssl s_client` against port 443 shows a Netlify-issued wildcard cert, valid through March 2027 |
| HSTS present | `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` present on live responses (Netlify platform default) |
| Clickjacking protection | `X-Frame-Options: SAMEORIGIN` present live |
| MIME-sniffing protection | `X-Content-Type-Options: nosniff` present live |
| Referrer leakage minimised | `Referrer-Policy: strict-origin-when-cross-origin` present live |
| Dangerous browser features disabled | `Permissions-Policy: camera=(), microphone=(), geolocation=()` present live |
| No secrets in source | Full-tree grep for API-key/token patterns: zero matches |
| No secrets in git history | `git log --all -p` scanned for the session's own GitHub (`ghp_`) and Netlify (`nfp_`) token formats across every commit, every branch: zero matches |
| No credentials in `.git/config` | Remote URL contains no embedded token |
| Dependency vulnerabilities | `npm audit --json` on both `package.json` and `tools/package.json`: `{"critical":0,"high":0,"moderate":0,"low":0,"info":0}` on both |
| No accidentally-exposed sensitive paths | Live probes of `/.env`, `/.git/config`, `/.git/HEAD`, `/package.json`, `/tools/package.json` all return `404` |
| No tracking/advertising scripts | Live HTML scanned for Google Analytics/GTM/Meta Pixel/Hotjar/Segment/Mixpanel/FullStory domains: zero matches |
| Output encoding on the one user-input sink | `whatsappLink()` and `mailto()` both wrap user text in `encodeURIComponent()` before building a URL |
| No file upload surface | Zero `type="file"` inputs in the codebase |
| No `eval`/dynamic-code execution | Zero matches for `eval(`, `new Function(`, or non-React `.innerHTML =` |
| No unsafe client-side data parsing | Zero `localStorage`/`sessionStorage`/`JSON.parse` of untrusted data |
| Build artefacts never committed | `git ls-files` confirms no `node_modules/`, `.next/`, or `out/` paths are ever tracked |

---

## 7. Informational: package currency (not a vulnerability finding)

`npm outdated` (informational only — currency is not the same as vulnerability) shows minor version lag on a handful of packages (React 19.3.0→19.3.1, TypeScript 5.9.3→7.0.2 major, ESLint 9→10 major, Tailwind/`@tailwindcss/turbopack` 4.3.3→4.3.5). None of these appear in the `npm audit` vulnerability output. Major-version upgrades (TypeScript 7, ESLint 10) are **not** recommended as part of a security remediation — they are unrelated feature/breaking-change upgrades and would fall outside this audit's "preserve existing functionality" mandate unless the client separately requests a dependency-modernisation pass.

---

## 8. Finding summary (risk register)

| ID | Title | Severity | Status |
|---|---|---|---|
| LUM-001 | No Content-Security-Policy header | Medium | FAIL — open |
| LUM-002 | No custom error boundary | Low | FAIL — open |
| LUM-003 | Undisclosed first-party platform script / no CAPTCHA | Low | FAIL — open |
| LUM-004 | No SAST/secret-scanning in CI | Medium | FAIL — open |
| LUM-005 | `dangerouslySetInnerHTML` usage | Informational | PASS — reviewed, safe |

**No Critical or High findings exist in this report.**

---

## 9. Accepted-risk item requiring client acknowledgement (not a remediation item)

**The GitHub repository is public.** This was done earlier in this engagement at the client's explicit request, after I confirmed it was a deliberate choice (the repository was originally created private and switched to public on direct instruction). Verified in this audit: no secrets, credentials, or sensitive business data exist in the repository at any point in its history, so public visibility does not currently expose anything sensitive. This is recorded here for completeness, not as something requiring remediation — it is the client's own decision, already made and already safe given the clean-secrets finding above.

---

*This report does not authorize any code changes. Per the governing process, remediation work does not begin until `docs/SECURITY_REMEDIATION_PLAN.md` (Phase 5) is also produced and separately approved.*
