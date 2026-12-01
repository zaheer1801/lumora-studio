# Security Remediation Plan — Lumora Studio

| | |
|---|---|
| **Phase** | 5 — Remediation Planning ONLY (Revision 3, addressing four final review points on Revision 2) |
| **Status** | Awaiting approval. **No code, config, or workflow files have been created or modified under this plan.** |
| **Branch** | `security-hardening` |
| **Prior versions** | Revision 1: `ad1dd94`. Revision 2: `616fa19`. This revision supersedes both; nothing from either was implemented. |
| **Scope boundary** | This document proposes changes. It does not make them. Phase 6 (implementation) begins only after explicit, separate approval. |

---

## 0. Revision log — what changed from Revision 1, why, and what it affects

An independent review of Revision 1 found eight issues. Each is addressed below; this log states the technical reason and the impact on the rest of the plan, before the full plan body (§1 onward) incorporates the changes.

| # | Issue raised | Technical reason it was wrong | Impact on the plan |
|---|---|---|---|
| 1 | `semgrep/semgrep-action` is deprecated | **Verified via GitHub API**: `semgrep/semgrep-action` is archived (`archived: true`), last pushed April 2024, and its own description reads "This project is deprecated." | §5 (LUM-004) rewritten to use Semgrep's current documented container-based CLI approach — no marketplace Action involved at all for Semgrep, which is itself a bigger change than a version bump. |
| 2 | Gitleaks v2.3.6 is unsupported | **Verified via the v3 README directly**: GitHub removed Node 20 from all GitHub-hosted runners on **September 16, 2026** — before today. `gitleaks-action@v2` (a Node 20 action) does not merely risk deprecation; it **cannot run on a GitHub-hosted runner today**, full stop. | §5 (LUM-004) now specifies v3.0.0, SHA `e0c47f4f8be36e29cdc102c57e68cb5cbf0e8d1e` (verified via GitHub's tags API), with its Node 24 / runner-v2.327.1+ requirement stated, and the `GITHUB_TOKEN` usage corrected to be precise (see #2 detail below). |
| 3 | Not all Actions were SHA-pinned | `actions/checkout@v4` and `actions/setup-node@v4` were left as mutable version references in Revision 1, inconsistent with the SHA-pinning applied to Gitleaks/Semgrep. Checked current releases via GitHub's API: **v4 is three major versions behind** for both (current: checkout v7.0.1, setup-node v7.1.0). | §5 rewritten with every `uses:` line pinned to a verified, currently-maintained release's exact commit SHA — not just pinned, but pinned to something current. |
| 4 | Dependency audit covered only the root package | Revision 1's `dependency-audit` job ran `npm audit` once, implicitly in the repo root, never touching `tools/package.json` (a distinct lockfile tree with its own dependencies — Playwright, Sharp, the ffmpeg binary installer). | §5 now runs two explicit, separately-scoped audit steps with stated `working-directory` and lockfile for each. |
| 5 | CSP reassessment requested | A deeper investigation (detailed in §4) found that Netlify's `_headers` file mechanism — a *different*, more granular mechanism than `netlify.toml`'s glob-based header blocks — **can** carry an exact, per-page `Content-Security-Policy` with build-computed script hashes, entirely at build time, with **no Edge Function and no backend**. This was not identified in Revision 1. | §4 (LUM-001) substantially rewritten. `script-src` moves from `'unsafe-inline'` to hash-based and becomes genuinely strict. `style-src` still needs `'unsafe-inline'` — that constraint didn't change (reason restated, more precisely, below) — so this is a real improvement to one directive, not a full rewrite of the compromise. |
| 6 | Privacy disclosure overclaimed | The proposed sentence said the Netlify badge script is "not analytics or advertising trackers" as a flat, categorical claim. The actual evidence behind it was a **static source review only** (explicitly flagged as such elsewhere in the same document) — asserting a flat conclusion overstates what a static read of minified JS can actually rule out. | §6 (LUM-003) rewrites the proposed sentence to be scoped to the evidence actually collected, and adds a proposed (optional, separately-approved) runtime/dynamic investigation to strengthen that evidence if desired. |
| 7 | Error boundary classified as "mandatory security remediation" | Re-examined honestly: the audit's own reasoning for LUM-002 already said its Low severity exists *specifically because* there's no server to leak internals from. There is no genuine security control being restored here — it's a missing reliability mechanism Next.js happens to also offer. I cannot justify "mandatory security" for this with a straight face. | §3 (LUM-002) reclassified throughout as a **recommended reliability improvement**, not a security remediation item. The summary table in §10 and the mandatory/optional split in §11 reflect this. |
| 8 | Wrong commit reference at the end of the document | Revision 1's closing section stated `security-hardening` "remains at `749080e`" — the commit *before* Revision 1 itself was committed, because the document was written before its own commit hash existed. That's not fixable prospectively; it's fixed by referencing the actual resulting commit retrospectively. | §12 now correctly states that Revision 1 *was* committed as `ad1dd94`, and that this revision creates a new commit on top of it — without guessing this revision's own future hash, for the same reason the original mistake happened. |

Everything **not** listed above (the file inventory shape, LUM-005's conclusion, the manual-configuration items, the explicit non-goals) was not challenged and is carried forward unchanged.

---

## 0a. Revision 3 log — four final review points on Revision 2

| # | Issue raised | Technical reason | Impact on the plan |
|---|---|---|---|
| 1 | §4's "does not protect against" list contained a bullet whose own text described a protection, not a gap | The bullet said an injected inline script "would actually be blocked," which is a protection — it had been filed under the wrong heading. Separately, the surrounding text risked reading as a claim of a fully strict CSP. | §4 rewritten: the bullet moved to "protects against," and a new explicit point added that `script-src 'self'` still permits loading any *external script file from the same origin* with no hash check — hash-matching only governs inline `<script>` blocks, so this is not a claim of blanket strictness. |
| 2 | Evaluate `style-src 'self'; style-src-attr 'unsafe-inline'` in place of blanket `style-src 'self' 'unsafe-inline'` | **Verified before recommending**, not assumed: checked the MDN/`browser-compat-data` project's own compatibility data for `style-src-attr` directly. Supported since Chrome 75 (2019), Firefox 108 (Dec 2022), Safari 15.4 (Mar 2022) — all several years current. The split narrows `'unsafe-inline'` to attributes only, leaving `style-src-elem` to fall back to plain `'self'` (blocking the `<style>`-block injection this site has zero legitimate use for) at no animation/styling cost on any realistically current browser. | §4's policy and `tools/generate-csp-headers.mjs`'s `STATIC_DIRECTIVES` both updated to the narrower split. |
| 3 | Is `GITHUB_TOKEN` still required with `GITLEAKS_ENABLE_COMMENTS: false`? | **Re-verified against the action's actual bundled source code**, not just its README, since the README-level explanation given in Revision 2 turned out to be incomplete. The token is hard-required, unconditionally, for any `pull_request`-triggered run — to fetch the PR's commit range via the GitHub API, a *different and more fundamental* need than posting a comment. `push`-triggered runs never touch it at all. Since this workflow triggers on both events, removing the token would hard-fail every PR-triggered run. | §5's `GITHUB_TOKEN` explanation rewritten with the verified mechanism; the token stays, for a corrected reason. |
| 4 | Harden `tools/generate-csp-headers.mjs` against silent failure | A hash-based CSP is only as trustworthy as the extraction behind it. Added: a cross-check that every `<script>` tag in a page is accounted for as either hashed-inline or excluded-external (catches a regex miss); a hard failure if a page has zero inline scripts (every page this project builds is verified to have Next's own hydration scripts, so zero means something broke); and a hard failure if a route from this project's own existing `ROUTES` list (`tools/lib/static-server.mjs`) has no corresponding generated page. | §4's script rewritten with these checks. Still zero new npm dependencies — the one new import is from this project's own existing tooling module, not a package. |

---

## 1. Corrected severity classification (carried forward, unchanged)

| Severity | Count | Finding IDs |
|---|---|---|
| Critical | 0 | — |
| High | 0 | — |
| **Medium** | **2** | LUM-001 (CSP), LUM-004 (CI/SAST/secret-scanning) |
| **Low** | **2** | LUM-002 (error boundary — see reclassification in §0 item 7), LUM-003 (platform script disclosure + no CAPTCHA) |
| Informational | 1 | LUM-005 (`dangerouslySetInnerHTML` — reviewed, safe, no change) |

---

## 2. File inventory (updated)

| File | Action | Mandatory / Recommended |
|---|---|---|
| `netlify.toml` | **Modify** — add CSP header for the non-page-specific headers path; **remove** any site-wide CSP from here once `_headers` takes over that specific header, to avoid the two mechanisms both declaring the same header for the same path (Netlify's own docs do not define precedence for that case — avoided rather than risked) | Mandatory (LUM-001) |
| `tools/generate-csp-headers.mjs` | **Create** — new build-time script, same category as the existing `tools/fix-prefetch-payloads.mjs` | Mandatory (LUM-001) |
| `out/_headers` | **Generated at build time** — not committed to git (build output, same as `out/` generally) | Mandatory (LUM-001), but it's a build artifact, not a source file |
| `package.json` (`"build"` script) | **Modify** — one more `&&`-chained step, same pattern already used for `fix-prefetch-payloads.mjs` | Mandatory (LUM-001) |
| `src/app/error.tsx`, `src/app/global-error.tsx` | **Create** | **Recommended** reliability improvement (reclassified — see §0 item 7) |
| `src/config/site.ts` (`privacy.sections`) | **Modify** — one evidence-scoped sentence (revised wording, see §6) | Mandatory (LUM-003) |
| `.github/workflows/security.yml` | **Create** — rewritten per §5 | Mandatory (LUM-004) |
| `.github/dependabot.yml` | **Create** | Optional |
| `SECURITY.md` | **Create** | Optional |
| *(Optional, separately approved)* a Playwright-based runtime network-trace of the Netlify badge script | **New, one-off investigation script** if you want stronger evidence than the static review | Optional (see §6) |

No file is deleted. No existing component is rewritten. `error.tsx`/`global-error.tsx` remain additive-only.

---

## 3. LUM-002 — Error boundary: reclassified as a reliability improvement (not mandatory security)

**This item is unchanged technically from Revision 1** — same proposed `error.tsx`/`global-error.tsx` content, same verified compatibility with static export (checked against this project's own bundled Next.js docs), same current `retry` prop name (not the older `reset`). **What changed is the label.**

### Why "mandatory security remediation" doesn't hold up
The audit's own LUM-002 write-up already said the severity is Low *specifically because there is no server to leak internals from*. Restated plainly: there is no confidentiality or integrity control missing here. What's missing is a *fallback UI* for an exception that, today, has no known trigger (no untrusted-data parsing exists client-side — confirmed in Phase 3). That is a reliability/UX gap, not a security gap. I don't have a security justification for calling this mandatory, so I'm not calling it that.

### What this changes in practice
Nothing about the proposed code changes. It changes where this item sits in the mandatory/optional split in §11, and it means this item alone is not a blocker for considering the "mandatory" findings resolved.

*(The exact proposed `error.tsx` / `global-error.tsx` content from Revision 1 is unchanged and is restated in Appendix A, so this section doesn't repeat ~60 lines of identical code.)*

---

## 4. LUM-001 — Content-Security-Policy: reassessed (Medium)

### The question posed: can a build-generated `_headers` file support page-specific hashes?

**Yes — verified, not assumed, via Netlify's own documentation**, and this changes the recommendation for `script-src` specifically.

Netlify supports **two separate mechanisms** for custom response headers:
1. `netlify.toml`'s `[[headers]]` blocks (glob-pattern based) — what the site already uses for `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
2. A plain-text `_headers` file in the **publish directory** (`out/`), which Netlify reads at deploy time. Per Netlify's documentation, this file supports **exact, non-wildcard paths** (e.g., a rule for exactly `/work/altivue/index.html`), and — critically — **"If you're running a build command or site generator, the `_headers` file should end up in the folder you're deploying."** That sentence is the whole mechanism: a build script can *generate* this file with one block per page, each with that page's own computed values, entirely before Netlify ever sees it. No server, no Edge Function, no per-request computation — it's baked into the static output, the same category of thing `tools/fix-prefetch-payloads.mjs` already does for a different problem in this exact project.

### Why this works *especially well* for this specific architecture
In a server-rendered app, a build-time hash would risk going stale if page content could differ per request. That risk **does not exist here**: this is a static export — what `next build` produces in `out/` is byte-for-byte what Netlify serves, with zero per-request variation (confirmed throughout Phases 1–3: no server, no dynamic rendering). A hash computed once, at build time, from the final HTML file is therefore *guaranteed* to match what's served, for as long as the static-export architecture holds. This is a case where the site's biggest architectural constraint (no server) is also what makes the stronger CSP option safe to rely on.

### `style-src`, narrowed further per the final review (`style-src-attr` vs. blanket `style-src 'unsafe-inline'`)

**The underlying constraint is unchanged**: framer-motion sets many *inline style attributes* (confirmed via live inspection: `style="opacity:1"`, `style="animation:lumora-dot 1.25s ease-in-out 0s infinite"`, etc.) with values that differ per element instance and per animation state, and CSP hashing only covers `<style>` *elements*, not inline `style=` *attributes*. That part of Revision 2 was correct and doesn't change.

**What changes**: CSP Level 3 splits the old blanket `style-src` into `style-src-elem` (governs `<style>` blocks and `<link rel="stylesheet">`) and `style-src-attr` (governs inline `style=` attributes specifically). The proposed policy adopts this split:

```diff
-style-src 'self' 'unsafe-inline';
+style-src 'self';
+style-src-attr 'unsafe-inline';
```

With this, `'unsafe-inline'` only ever applies to inline style *attributes* — exactly what framer-motion needs. `style-src-elem` is left unset, which means it **falls back to `style-src 'self'`**, so an injected `<style>` block (which this site has zero legitimate use for — confirmed in Phase 3, zero `<style>` elements exist anywhere) would now actually be blocked. This closes a real gap the blanket policy left open, at zero functional cost, because nothing on the site uses `<style>` blocks today.

**Compatibility, verified rather than assumed** (checked against the MDN/`browser-compat-data` project's own compatibility data for `style-src-attr` before recommending this): supported since **Chrome 75** (2019), **Firefox 108** (December 2022), and **Safari 15.4** (March 2022) — all several years old as of this engagement. The one real risk: a browser *older* than those versions does not recognize `style-src-attr` at all, and for such a browser the directive is treated as absent, meaning it falls back to enforcing base `style-src` — which, under the narrowed policy, is `'self'` with **no** `'unsafe-inline'` — for attributes too, which would actually block the animations in that one old browser. Given the verified version floor is already 4+ years old, and this site's own stack (React 19, Next 16) does not target browsers that old for other reasons, this is judged an acceptable, verified trade-off — not a blind one.

**Recommendation: adopt the narrower policy.** It doesn't break animations or styling for any realistically-current browser (verified above), and it closes a real, zero-cost gap (`<style>`-block injection) that the blanket policy left open for no benefit, since nothing on the site legitimately uses `<style>` blocks.

### A precedence question that had to be checked, and came back genuinely unresolved
Netlify's documentation does **not** state what happens if `netlify.toml` and `_headers` both declare the **same** header for the **same** path — and its own guidance for a related scenario explicitly says to remove one source rather than mix them. **Resolution: the two mechanisms will not be asked to do the same job.** `netlify.toml` keeps carrying `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` (page-independent, unaffected by this change) and will have its CSP line **removed** once `_headers` takes over that one header. `_headers` carries **only** `Content-Security-Policy` (and, during testing, `Content-Security-Policy-Report-Only`), nothing else. Different header names from different sources for the same path is unambiguous; the same header from two sources is the thing being avoided.

### A second open question, flagged honestly rather than guessed
Netlify's documentation does not clearly state whether `_headers` path-matching uses the **request URL** (`/work/altivue/`, matching this site's `trailingSlash: true` URLs) or the **physical file path** (`/work/altivue/index.html`). Rather than guess, the proposed generator script writes **both forms** for every page during Phase 6, and this gets settled definitively, not assumed, by the live verification step in the testing plan below — checking actual response headers against the real deployed paths, the same method already used throughout the Phase 3 audit.

### Technical implementation (proposed, not yet created)

`tools/generate-csp-headers.mjs` (new, same style as the existing build-tooling scripts in this project):

```js
/**
 * Generates out/_headers with a per-page Content-Security-Policy, using
 * SHA-256 hashes of each page's actual inline <script> content — computed
 * from the real, already-built HTML, so the hash is guaranteed to match
 * what Netlify serves (static export: no per-request variation exists).
 *
 * Run as the last step of `npm run build`, after `next build` and after
 * fix-prefetch-payloads.mjs.
 *
 * Toggle between testing and enforcing by changing ENFORCE below — this
 * follows the same "one exported constant controls behaviour" pattern
 * already used elsewhere in tools/ (e.g. PORT in preview.mjs).
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
// Reusing this project's own existing route list rather than hardcoding a
// second one here — one source of truth, same list tools/audit.mjs already
// drives Playwright from.
import { ROUTES } from "./lib/static-server.mjs";

const OUT = path.resolve(import.meta.dirname, "..", "out");

// false = Content-Security-Policy-Report-Only (testing phase, blocks nothing)
// true  = Content-Security-Policy (enforcing) — flip only after the live
//         header-matching check below has run clean on every route.
const ENFORCE = false;

const HEADER_NAME = ENFORCE ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only";

const STATIC_DIRECTIVES =
  "default-src 'self'; " +
  // Split per the final review: 'unsafe-inline' now applies only to inline
  // style ATTRIBUTES (what framer-motion needs). style-src-elem is left
  // unset, so it falls back to plain 'self' — an injected <style> block
  // would be blocked, closing a gap the old blanket policy left open for
  // no reason, since this site has zero legitimate <style> elements.
  "style-src 'self'; " +
  "style-src-attr 'unsafe-inline'; " +
  "img-src 'self' data:; " +
  "font-src 'self'; " +
  "connect-src 'self'; " +
  "object-src 'none'; " +
  "base-uri 'self'; " +
  "form-action 'self'; " +
  "frame-ancestors 'self'";

function sha256(content) {
  return `'sha256-${createHash("sha256").update(content, "utf8").digest("base64")}'`;
}

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(full);
    else if (entry.name.endsWith(".html")) yield full;
  }
}

/**
 * Extracts inline <script> content for one HTML file, and refuses to
 * proceed silently if anything looks wrong — a CSP header is only as
 * trustworthy as the hash list behind it, so a build-time mistake here
 * must fail the build, not ship a weaker-than-intended policy.
 */
function extractInlineScripts(html, relPath) {
  const allOpeningTags = html.match(/<script\b[^>]*>/g) ?? [];
  const externalTags = allOpeningTags.filter((tag) => /\bsrc\s*=/.test(tag));
  const inlineMatches = [
    ...html.matchAll(/<script(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/g),
  ];

  // Cross-check: every <script> tag in the file must be accounted for as
  // either "inline" (hashed) or "external" (src=, excluded from hashing —
  // this is the explicit confirmation that external scripts never end up
  // in script-src's hash list). If the two counts don't add up to the
  // total, the regex missed something — fail loudly rather than write an
  // incomplete policy that might block a legitimate script in enforce mode,
  // or worse, silently omit a hash and weaken the policy without anyone
  // noticing.
  if (inlineMatches.length + externalTags.length !== allOpeningTags.length) {
    throw new Error(
      `generate-csp-headers: script-tag accounting mismatch in ${relPath} ` +
        `(${allOpeningTags.length} <script> tags total, but only matched ` +
        `${inlineMatches.length} inline + ${externalTags.length} external). ` +
        `Refusing to write a CSP header that might be missing a required hash.`,
    );
  }

  // Every page this project builds is verified (Phase 3/5 of the security
  // audit) to carry at least Next's own RSC hydration scripts inline.
  // Zero here means something structural broke -- a Next version change,
  // a wrong directory, a build that silently produced an empty page -- not
  // that this particular page is a legitimate exception.
  if (inlineMatches.length === 0) {
    throw new Error(
      `generate-csp-headers: zero inline <script> tags found in ${relPath}. ` +
        `Every page this project builds is expected to carry Next's own ` +
        `hydration scripts; finding none means something is wrong.`,
    );
  }

  return inlineMatches.map((m) => sha256(m[1]));
}

const seenRequestPaths = new Set();
const blocks = [];

for await (const file of htmlFiles(OUT)) {
  const relPath = path.relative(OUT, file).replace(/\\/g, "/");
  const html = await readFile(file, "utf8");
  const hashes = extractInlineScripts(html, relPath);
  const policy = `script-src 'self' ${hashes.join(" ")}; ${STATIC_DIRECTIVES}`;

  // Both path forms, until the live header-matching check (see testing
  // plan) confirms which one Netlify actually applies for this site's
  // trailingSlash:true URLs — see the "second open question" above.
  const requestPath = "/" + relPath.replace(/index\.html$/, "");
  const filePath = "/" + relPath;

  seenRequestPaths.add(requestPath);
  blocks.push(`${requestPath}\n  ${HEADER_NAME}: ${policy}`);
  if (filePath !== requestPath) blocks.push(`${filePath}\n  ${HEADER_NAME}: ${policy}`);
}

// Fail the build if a route this project knows about (tools/lib/static-
// server.mjs's own ROUTES list — the same one tools/audit.mjs already
// drives Playwright from) has no corresponding generated page. This is
// what catches "an exported HTML file was missed": a route that failed to
// build, or a route this script's directory walk somehow skipped, now
// stops the build instead of silently shipping an incomplete _headers file.
const expectedPaths = ROUTES.filter((r) => !r.expect404).map((r) => r.path);
const missing = expectedPaths.filter((p) => !seenRequestPaths.has(p));
if (missing.length > 0) {
  throw new Error(
    `generate-csp-headers: expected a generated page at ${missing.join(", ")} ` +
      `but found none in out/. The build may have failed silently for this route.`,
  );
}

await writeFile(path.join(OUT, "_headers"), blocks.join("\n\n") + "\n");
console.log(
  `_headers written: ${blocks.length} path rules across ${seenRequestPaths.size} pages, header=${HEADER_NAME}`,
);
```

### Confirming the four hardening requirements explicitly
- **Fails if exported HTML files are missed**: the `expectedPaths`/`missing` check above, cross-referenced against this project's own existing route list.
- **Fails if script extraction is malformed**: the `inlineMatches.length + externalTags.length !== allOpeningTags.length` assertion in `extractInlineScripts` — if the regex's negative lookahead ever misses an edge case, the counts stop matching and the build fails instead of shipping a silently-incomplete policy.
- **External scripts confirmed excluded from inline hashes**: that same assertion is the explicit proof — `externalTags` (anything with `src=`) is counted *separately* from `inlineMatches` and is never passed to `sha256()`; the two are only ever added together for the sanity-check total, never merged into the hash list itself.
- **No new dependency**: `node:fs/promises`, `node:crypto`, `node:path` (all Node built-ins, unchanged from Revision 2) plus one import from this project's *own* existing `tools/lib/static-server.mjs` — no `npm install` required.

`package.json`:
```diff
-    "build": "next build && node tools/fix-prefetch-payloads.mjs",
+    "build": "next build && node tools/fix-prefetch-payloads.mjs && node tools/generate-csp-headers.mjs",
```

`netlify.toml` — remove the CSP line from the `/*` block once `_headers` is in place (the other three headers stay exactly as they are today):
```diff
 [[headers]]
   for = "/*"
   [headers.values]
     X-Content-Type-Options = "nosniff"
     Referrer-Policy = "strict-origin-when-cross-origin"
     X-Frame-Options = "SAMEORIGIN"
     Permissions-Policy = "camera=(), microphone=(), geolocation=()"
-    Content-Security-Policy-Report-Only = "..."
```

### What this policy does and does not protect against (stated plainly, per your instruction — corrected per the final review)

A heading/content mismatch in the previous revision is fixed here: the point about injected inline scripts being blocked was mis-filed under "does not protect against" when the text describing it said the opposite. It's a protection, so it now sits under "protects against," where it belongs.

**Protects against:**
- **An inline `<script>` tag injected by a future XSS bug.** A newly-injected inline script's content won't match any of the pre-computed hashes in the policy, so the browser refuses to execute it. This is the specific, real improvement over Revision 1's blanket `'unsafe-inline'` for `script-src`.
- Loading a script from an attacker-controlled **external** (different-origin) domain — no origin outside `'self'` is permitted at all, regardless of hashes.
- The page being framed by another origin (`frame-ancestors 'self'`), consistent with existing `X-Frame-Options`.
- A `<base>`-tag injection redirecting where relative URLs resolve.
- The contact form's `action` being hijacked to submit elsewhere (`form-action 'self'`).
- Any image, font, or network connection reaching an external origin.

**Does not protect against — and this is not a claim of a fully strict CSP:**
- **Loading an *external script file from the same origin* via `<script src="...">`.** `'self'` is a host-based allow rule — it permits *any* script file served from this site's own origin, with no hash check at all (hash-matching in this policy only applies to *inline* `<script>...</script>` blocks, which have no `src` attribute). If an attacker ever found a separate way to get a malicious file hosted at some same-origin path — a different vulnerability class entirely, e.g. a file-write bug, which this static site has no mechanism for today — `'self'` would let a `<script src="/that-path">` tag load it without needing to match anything. This policy is strict against *new inline injection*; it is not a claim that every same-origin script source is individually vetted.
- Anything achievable purely through inline **style** attributes or CSS (`style-src` — see the revised, narrower proposal below) — CSS-based data exfiltration or UI redressing via injected styles.
- Any vulnerability in a dependency that doesn't involve the browser enforcing this header at all (e.g., a build-time supply-chain compromise — that's what LUM-004's Gitleaks/Semgrep/`npm audit` are for, a different layer entirely).

### Testing procedure (unchanged intent, now also verifying the two open questions above)
Extend `tools/audit.mjs` (already drives Playwright across all 12 routes) to listen for the browser's native `securitypolicyviolation` event on every page load and interaction — zero new dependencies. Additionally: fetch the live site's response headers per exact route after deploying the Report-Only version, confirming (a) which of the two path forms Netlify actually matched, and (b) zero violations across all 12 routes at both tested widths, before ever flipping `ENFORCE` to `true`.

### Potential regressions
Same as Revision 1 for the Report-Only phase (none — it cannot block anything). For enforcement: if a future code change adds a *new* inline script whose content wasn't present at the build that generated the currently-cached `_headers`... this cannot actually happen, because `_headers` is regenerated by every build from that same build's own output — the hash and the script it covers are always produced together, in the same build step, which is the core guarantee this design relies on.

### Rollback procedure
Three independent, equally simple options: delete `tools/generate-csp-headers.mjs` and its line from the build script (stops generating `_headers` entirely); or set `ENFORCE = false` (reverts to Report-Only without removing the mechanism); or delete the one CSP-related line from wherever it's deployed. Any of the three redeploys in the same ~15 seconds already demonstrated for prior `netlify.toml` changes in this engagement.

---

## 5. LUM-004 — Automated security checks in CI (Medium) — rewritten

### What changed and why (see §0 items 1–4 for the evidence)
- Semgrep: no marketplace Action — Semgrep's own current documentation specifies running the **`semgrep/semgrep` Docker container directly as the job's `container:`**, then invoking the CLI (`semgrep scan`) as a plain step. This is a different shape (a container-based job, not an `uses:` Action step) than Revision 1 used, not just a version bump.
- Gitleaks: `v3.0.0`, exact commit SHA `e0c47f4f8be36e29cdc102c57e68cb5cbf0e8d1e` (verified via GitHub's tags API against the `gitleaks/gitleaks-action` repository just before writing this revision).
- `actions/checkout`: pinned to `v7.0.1`, SHA `3d3c42e5aac5ba805825da76410c181273ba90b1`.
- `actions/setup-node`: pinned to `v7.1.0`, SHA `949feb2413d6458794dcd2491c4babbbce0c15c1`.
- Dependency audit: now two explicit, separately-scoped steps.

### `GITHUB_TOKEN` — re-verified against the action's actual source, not just its README, per the final review

The previous wording said the token is used for "exactly one purpose... posting a PR comment." That was **incomplete**, caught correctly by the final review's question. To answer "is it still required with comments disabled?" properly, I fetched `gitleaks-action@v3.0.0`'s actual bundled source (not just its documentation) and read the code path directly:

- For a `push`, `workflow_dispatch`, or `schedule`-triggered run, the action calls a `Scan()` function that runs `gitleaks detect` against the already-checked-out local git history. **This path never references `octokit` or `GITHUB_TOKEN` at all.**
- For a `pull_request`-triggered run specifically, the action calls a *different* function, `ScanPullRequest()`, which opens with:
  ```js
  if (!process.env.GITHUB_TOKEN) {
    core.error("🛑 GITHUB_TOKEN is now required to scan pull requests. ...");
    process.exit(1);
  }
  ```
  — an **unconditional** hard requirement, checked before anything about comments is considered. The token is used here to call `GET /repos/{owner}/{repo}/pulls/{pull_number}/commits`, fetching the PR's commit range via the GitHub API — this is how the action knows *what to scan* for a pull request at all, a separate and more fundamental need than posting a comment afterward.

**Result**: `GITHUB_TOKEN` is **not removable** from this configuration. `GITLEAKS_ENABLE_COMMENTS: false` only suppresses the comment-posting sub-feature; it has no effect on the commit-fetching requirement above, and the two are independent code paths. Because this workflow's `secret-scan` job triggers on both `push` *and* `pull_request` (per the `on:` block), removing the token would not reduce exposure — it would make the job **hard-fail with exit code 1 on every pull-request-triggered run**, which is a functional break, not a safer configuration.

This doesn't change the "minimize credential exposure" goal in practice, though, for a reason worth being explicit about: `GITHUB_TOKEN` here is GitHub's own short-lived, automatically-issued, per-run token — not something stored in this repository's secrets, not something that can leak from *our* side, and not affected by anything discussed in LUM-004's "zero stored secrets" design goal. Keeping it costs nothing in exposure terms; removing it would only break a real feature. It remains unrelated to `GITLEAKS_LICENSE` (the separate, genuinely-optional paid key, required only for organization-owned repositories — this personal-account repo needs neither it nor any other configured secret).

### Design (full rewrite)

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
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint

  dependency-audit-app:
    name: dependency-audit (application)
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: package-lock.json
      - run: npm ci
      - run: npm audit --audit-level=high

  dependency-audit-tools:
    name: dependency-audit (dev tooling)
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: tools/package-lock.json
      - working-directory: tools
        run: npm ci
      - working-directory: tools
        run: npm audit --audit-level=high

  secret-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0 # full history — catches secrets in old commits, not just the diff
      - uses: gitleaks/gitleaks-action@e0c47f4f8be36e29cdc102c57e68cb5cbf0e8d1e # v3.0.0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }} # auto-provided by GitHub, not configured by us
          GITLEAKS_ENABLE_COMMENTS: false # avoid posting a PR comment that could itself echo a finding

  sast:
    runs-on: ubuntu-latest
    container:
      image: semgrep/semgrep@sha256:6e1b04340e60e910fbb4ddbf3c857ab0918f064417ad5ac530014ccb3cf8c8f1 # pinned digest, verified via Docker Hub
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      # Blocking: fails the job if any ERROR-severity finding exists.
      - run: semgrep scan --config p/javascript --config p/typescript --config p/react --severity ERROR --error
      # Non-blocking: WARNING/INFO findings are still visible in the job log,
      # same alert-fatigue reasoning as the dependency-audit steps above.
      - run: semgrep scan --config p/javascript --config p/typescript --config p/react
        if: always()

  build:
    runs-on: ubuntu-latest
    needs: [lint]
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
        env:
          NEXT_PUBLIC_SITE_URL: https://lumora-studio-mu.netlify.app
```

### Why `--config` is repeated explicitly rather than `--config auto`
Semgrep's current documentation shows a token-free Community Edition example using `--config auto`. That's a broader, auto-selected ruleset. Your instruction was to **preserve the intended JavaScript, TypeScript and React rule coverage** specifically — so the explicit `p/javascript p/typescript p/react` registry rulesets from Revision 1 are kept, not swapped for a different, broader default.

### `--error` and `--severity`, verified against Semgrep's own CLI reference
`--severity=ERROR` ("Report findings only from rules matching the supplied severity level... Each should be one of INFO, WARNING, or ERROR") combined with `--error` ("Exit 1 if there are findings") gives exactly "fail the job only on ERROR-level findings" — confirmed from Semgrep's documented flag behavior, not inferred from the flag names.

### Supply-chain note on the Semgrep Docker image specifically
This uses a **Docker image digest** pin (`@sha256:...`), not a Git commit SHA — a different mechanism from the GitHub Actions above, because there is no Actions repository involved for this job (it runs entirely inside the container). The digest above was read from Docker Hub's registry API at the time of writing this revision. Unlike a Git commit SHA, a pinned image digest will never pick up Semgrep's own rule-engine updates automatically — if that's undesirable long-term, the optional `.github/dependabot.yml` (§7) can be extended to track Docker image updates for this one reference, the same way it tracks npm dependencies.

### Potential regressions
Unchanged from Revision 1's reasoning: this workflow only runs checks against the repository; it never touches Netlify's independent build/deploy pipeline. The main realistic risk remains a false-positive SAST block, mitigated by scoping blocking to ERROR-severity only.

### Testing procedure
Same as Revision 1: a throwaway PR with a deliberately fake token pattern to confirm `secret-scan` fails on it; confirm the other jobs pass on the current, clean codebase; close without merging. Additionally now: confirm the two separate dependency-audit jobs each report against their own lockfile (visible in each job's own log output, since they're now separate named jobs rather than one combined step).

### Rollback procedure
Unchanged: delete `.github/workflows/security.yml`. No other file depends on it.

---

## 6. LUM-003 — Netlify badge disclosure & contact-form anti-abuse (Low) — privacy wording revised

### What changed and why
Revision 1's proposed sentence asserted, flatly, that the badge script is "not analytics or advertising trackers." That's a stronger claim than a static source review can fully back — a static read confirms *no cookie-setting and no third-party network call appeared in the code as written*, which is good evidence, but isn't the same as a runtime guarantee (minified/bundled code can obscure indirect calls that a plain-text search wouldn't catch). The revised wording below says exactly what was found, not a conclusion one step beyond it.

### Revised proposed addition to `src/config/site.ts` (`privacy.sections`)

```ts
{
  heading: "Platform scripts",
  body: "This site is hosted on Netlify, which may serve its own first-party operational scripts (for example, a small attribution badge) as part of hosting the site. We reviewed this script's source and did not find it setting cookies or sending data to a third party. It is not controlled by Lumora Studio.",
},
```

This states what was actually checked ("we reviewed... and did not find") rather than what was concluded beyond that check ("these are not trackers"). Same file affected, same zero impact on existing rendering code, same testing/rollback procedure as Revision 1 (re-render `/privacy`, confirm via `tools/audit.mjs`; revert by removing the one array entry).

### Proposed separate runtime investigation (optional, requires its own approval — not bundled into this plan's mandatory scope)
If stronger evidence than a static read is wanted, a small one-off Playwright script (not a permanent addition to `tools/`) could load the live site with network-request interception enabled and record every request the badge script actually makes at runtime, for a period of normal page interaction. This would upgrade the privacy-notice claim from "reviewed the source" to "observed its live behavior" — but it is **not proposed as part of this remediation plan's mandatory work**, since the current, more conservative wording above is already accurate without it. Flagging it here only because your instruction asked for this option to be named if relevant.

### Netlify Forms spam filtering and CAPTCHA — unchanged conclusion
Still not independently exercised (would require submitting the live form — avoided deliberately). Still **not recommending a CAPTCHA** — no evidence of an actual spam problem exists, and the existing honeypot plus Netlify's documented default filtering remain the right baseline until real volume data says otherwise.

---

## 7. LUM-005 — `dangerouslySetInnerHTML` (Informational — no code change)

Unchanged from Revision 1. No code change proposed or required; already fully documented in `docs/SECURITY_AUDIT_REPORT.md` §5.

---

## 8. Optional improvements (unchanged from Revision 1, one addition)

Carried forward: `SECURITY.md`, `.github/dependabot.yml`, and the deploy-preview-visibility question for you to confirm (§7c of the original plan body, unchanged).

**One addition**: given the Semgrep container image is now pinned to a digest (§5), consider configuring Dependabot's `docker` ecosystem (in the same optional `dependabot.yml`) to track that one image reference, so it doesn't silently fall behind the way an unpinned-and-forgotten reference would, while still keeping the deliberate, reviewed pin rather than a mutable tag.

---

## 9. Manual configuration required (unchanged from Revision 1)

Same four items: confirming Netlify badge removal eligibility on your plan, deciding on reCAPTCHA only if spam becomes real, GitHub branch protection on `main` requiring the new CI jobs, and the deploy-preview visibility decision. None of these are affected by the technical revisions above.

---

## 10. What this plan explicitly does not do (unchanged, restated)

No backend, authentication system, or database is introduced. `tools/generate-csp-headers.mjs` runs entirely at build time, using only Node's built-in `crypto` module — no new npm dependency. No Edge Function is introduced anywhere, per your explicit instruction — the `_headers` mechanism achieves the stricter `script-src` without one. No existing page, component, or visual design changes.

---

## 11. Summary — mandatory vs. recommended, at a glance (updated)

| Finding | Severity | Mandatory change | Recommended (not mandatory) |
|---|---|---|---|
| LUM-001 | Medium | CSP: `_headers`-based per-page script hashes (Report-Only → Enforce), `netlify.toml` CSP line removed | — |
| LUM-002 | Low | *(reclassified — see §0 item 7 and §3)* | `error.tsx` + `global-error.tsx`, as a **reliability** improvement, not required to close this finding from a security standpoint |
| LUM-003 | Low | One evidence-scoped sentence in `src/config/site.ts` | Runtime/dynamic investigation of the badge script (§6); CAPTCHA explicitly **not** recommended |
| LUM-004 | Medium | `.github/workflows/security.yml` (rewritten per §5) | `.github/dependabot.yml` (now also covering the Semgrep image digest), `SECURITY.md` |
| LUM-005 | Informational | None | — |

---

## 12. Commit reference

Revision 1 was committed as **`ad1dd94`**. Revision 2 was committed as **`616fa19`**, on top of it. `main` remained untouched at `efda9b2` throughout both and remains so now. This revision (3) creates a new commit on top of `616fa19`; consistent with the fix in item 8 of §0, that new commit's hash is not predicted here in advance — it will be reported in the response that follows this document, after the commit exists.

---

## Appendix A — LUM-002 proposed code (unchanged from Revision 1, restated for completeness)

`src/app/error.tsx`:

```tsx
"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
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

`src/app/global-error.tsx`:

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

---

**This plan proposes changes. It makes none.** **Waiting for your explicit approval before Phase 6 (implementation) begins.** Approval of this revision is not itself that approval.
