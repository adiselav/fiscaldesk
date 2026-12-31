---
task: web-foundation
artifact: review
round: 1
plan_version: 1
reviewed_commit: 29f0bf5
verdict: approved
---

# Code review: web-foundation, round 1

## Reviewed

- `git diff main...29f0bf5` (base f0fbc54): 15 files, +3642 / -0 lines. Clean task branch at entry, confirmed scope v1, approved critique round 1 and completed development round 1. Eight commits follow GIT-1 and GIT-2. No backend changes or edits to earlier approved artifacts.
- Independent WSL checks with Node 24.24.0 and npm 11.21.3: Vite 8.4.6 build passed, API 10/10 and web 21/21 passed, both ESLint runs clean with zero warnings allowed. No API build script. Git whitespace check passed.
- Budget: 155/300 lines in 7/10 files (manifest 28, HTML 12, main 4, App 75, Vite 21, Vitest 7, ESLint 8). Excluded two tests, five documents and the generated lockfile. Plan 145/200 lines. Vue 3.5.48 is the sole new direct runtime dependency (1/1). Router and Pinia remain deferred to tasks 03 and 04.

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `90c2237` | 1. Scaffold and audit | R1, R7. Private JS ESM package. Manifest and lock root agree, including eight development tools. Locked packages have npm registry URLs and integrity entries. See F1. |
| 2 | `e2c0bfa` | 2. Configure development and checks | R1, R3, R4, R7. Moving T4 forward verifies the actual proxy config in the same commit. Vue parser resolved. Lint covers tests and configs. |
| 3 | `f1f309b` | 3. Render and verify availability | R2, R5, R6. Single mount, local Composition API state, Romanian feedback and native retry. No polling or unsafe rendering. |
| 4 | `3782cb1` | 4. Verify the complete change | R1–R7. T1–T3 use deferred requests, real Response fixtures, unmount and stub cleanup. T4 already present. T5 protects direct Express behavior. |

### Contract and evidence

- R1 (JS-1): retained files match the planned minimal create-vue JavaScript setup. The development log records create-vue 3.20261210.1 with --bare --vitest and clean npm ci. Git contains the cleaned result only. Neither generation nor installation was repeated.
- R2, R5, R6 (FE-1, JS-2, SEC-2): onMounted starts one relative GET. Only an OK 200 with the sole JSON field status equal to "ok" succeeds. Eleven negative cases include network, HTTP, parsing, shape and disclosure failures. Retry sets pending before awaiting Fetch. Two clicks before Vue updates the DOM produce one new call. Another failure restores retry and recovery removes it. Romanian lang, main heading, persistent status region, text labels, visible keyboard focus and wrapping layout support accessible use. No secrets or backend SDK.
- R3, R4 (D2, FE-2): strict port 5173 proxies to localhost:3000 without custom CORS. The shared anchored segment match and single replacement preserve encoded values and repeated keys. T4 checks bare prefixes, /apix, embedded prefixes and /api/api/health?probe=1 becoming /api/health?probe=1. Express registers /health.
- T7 records proxied 200 with exact JSON versus direct prefixed 404, one request per load at 1366 and 360 px, no overflow, outage 502 and successful retry after restart. Mobile 304 on revalidation is consistent with browser 200 and the uncached 200 control. This evidence comes from development. Express logs omit URLs, so query preservation is verified at the rewrite boundary. No repeat browser run.
- R7 (TEST-1, TEST-2): non-interactive checks cover visible states and request counts. The proxy test imports the actual configuration. API tests cover the unprefixed 200, prefixed 404 and default port.

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | minor | `web/package-lock.json:905`, `:1176`, `:1531`, `:1716` | Five moderate npm audit entries in the test toolchain, tracked by TD-web-foundation-1. | R1, R7 | When compatible patched versions resolve, refresh the lockfile and verify npm audit and Vitest. No change required for approval. |

## Previous findings

None. First review.

## Tech debt

- Every placeholder has a TODO and debt row: yes, no placeholders found.
- Accepted as debt in this review: F1 (TD-web-foundation-1, open).
- Independent npm audit found three underlying advisories across five package entries. @vue/test-utils 2.6.0 pulls js-beautify 2.0.3. Both glob 13.0.7 and editorconfig 3.0.2 beneath it use minimatch 10.2.6. ESLint resolves a separate minimatch 11.0.31.
- [Glob ignore expansion](https://github.com/advisories/GHSA-qxr8-q827-836c) and [minimatch amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249) risk resource exhaustion. [Escaping errors](https://github.com/advisories/GHSA-c859-jr93-m5j4) can produce incorrect matches. The tests use controlled fixtures and pass no untrusted patterns to these tools. No application path uses them. npm audit --omit=dev reported zero vulnerabilities.
- Registry metadata shows the current test utilities and beautifier still require the affected chains. The beautifier requests glob ^13.0.6 and editorconfig ^3.0.2. Both locked parents constrain minimatch to 10.x. Patched glob and minimatch releases fall outside those ranges. The suggested test-utils 2.4.11 downgrade falls outside ^2.6.0. No compatible full fix identified. No overrides or automatic fixes applied.

## Decision

Approved. No blockers or major findings. Continue with task-testing in a fresh conversation.
