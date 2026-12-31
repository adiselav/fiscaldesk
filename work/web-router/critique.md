---
task: web-router
artifact: critique
round: 1
plan_version: 2
verdict: approved
---

# Plan critique: web-router, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R7 mapped below against confirmed scope v1. |
| One logical increment; existing behavior keeps working | pass | Two testable steps in one web task. The same App owns the health check throughout. |
| Within the increment budget (files, lines, dependencies) | pass | Independent estimate of 65–110 changed production lines in 7 files and one new direct runtime dependency. |
| Testable: essential tests mapped to requirements, commands given | pass | TEST-1, TEST-2. Both package scripts, Vitest jsdom configuration, API suites and proxy tests exist. Browser checks cover what memory history cannot establish. |
| Concise: under about 200 lines, snippets only for critical parts | pass | 159 lines including frontmatter. Short route and test setup examples. |
| Follows `docs/standards/` (rule IDs) | pass | JS-1, JS-2, FE-1, FE-2, TEST-1, TEST-2, GIT-1 and GIT-2. No new credentials or private data (SEC-2). |
| Consistent with `docs/ARCHITECTURE.md` | pass | D2 retained. Relative Fetch through Vite. Production hosting remains in task 20. |
| No over-engineering | pass | Three static views share route records. No extra router factory, store, guards or server changes. |
| Placeholders recorded, with what removes them | pass | None needed. Shared filters remain in task 04. |
| Snippets correct and secure | pass | Explicit paths, terminal catch-all without redirect, isolated router per mount. No untrusted HTML or dynamic component lookup. |
| Risks identified | pass | M1–M5 distinguish document loads, client navigation, retries and proxy responses. |

## Version history

On web-router, `827154b` confirmed scope v1, `f0d15f6` added plan v1 and `9c4fe97` changed only the plan. No earlier critique exists. Both plan subjects match the prescribed format. The revision increments version, retains scope_version 1 and correctly answers round 0. It documents the two steps, stronger assertions and proxy boundary probe.

Planning step 1 permits a user-requested revision before critique. With unchanged scope and no prior findings, the recorded planning request is the only indicated trigger. Git cannot independently establish the wording or origin of that request. The version sequence and metadata are consistent with that procedure. No missing critique round or outstanding correction is evident.

## Acceptance and feasibility

- **R1–R3.** Installing the router before mount and replacing only the heading with RouterView preserves the shell. The Romanian About copy covers investments, annual currency totals, D212 preparation and both limitations. The catch-all renders in place for nested misses. T1–T2 verify links, headings, retained path and recovery. The absolute entry in web/index.html supports nested loads. M1–M2 check direct entry, refresh, Back and Forward with [HTML5 history](https://router.vuejs.org/guide/essentials/history-mode.html).
- **R4.** Wrapping links and the existing flexible card are credible at 360 and 1366 px. Bold underline, visible focus and [exact aria-current](https://router.vuejs.org/api/interfaces/routerlinkprops#ariacurrentvalue) distinguish location from keyboard focus. T1–T2 scope assertions to nav. M2 covers Tab, Enter and overflow including fallback recovery.
- **R5.** App.vue already calls checkConnection on mount and sets pending before the first await. The failure guard therefore excludes a second synchronous retry. T1–T4 retain strict response validation and private error suppression, check status node identity and count calls across pending, failure and recovery. M3 verifies live retry.
- **R6.** The existing anchored [Vite proxy](https://vite.dev/config/server-options.html#server-proxy) handles HTTP requests before SPA fallback. Client links never target the API. T5 verifies the exact encoded query and single rewrite. Express does not echo the query. T6 and M4–M5 distinguish JSON 404 for /api/missing even with HTML Accept from the Vue page at /apix/health.
- **R7.** The [Vue Test Utils pattern](https://test-utils.vuejs.org/guide/advanced/vue-router.html) of initial push, readiness, mount and flushing clicks suits these static routes. A fresh memory history and router isolate each test. Existing cleanup, expectState and deferred responses are reusable. Both test and zero-warning lint commands and the web build are defined. Execution belongs to later phases.

## Independent estimate

- Step 1: 40–65 lines across seven production files. Allow 2–3 for the manifest, 8–12 for routes, 20–32 for three views, 6–10 for main.js and 4–8 for App.vue. The planned 58 is plausible.
- Step 2: 25–45 further lines in App.vue only. The planned 32 assumes compact CSS. Wrapping, link states, focus and status spacing could take more. The combined 90 is reasonable. Separate views explain exceeding the roadmap estimate without changing the 20 tasks.
- Count additions and deletions against main, excluding tests, documentation and generated lockfile. Only scope and plan differed before critique. Actual production totals require the staged implementation.
- The current web manifest declares only Vue at runtime. The [5.7.7 manifest](https://registry.npmjs.org/vue-router/5.7.7) checked via npm view accepts locked Vue 3.5.48 and optional Vite 8.4.6. Pinia is optional. WSL Node 24.24.0 satisfies the web and Vite engines. Only vue-router is planned as a new direct runtime dependency.

## Required changes

| ID | Plan section | Problem | Required change |
| --- | --- | --- | --- |
| — | — | None | None |

## Suggestions

- In M2, start on the missing page and go Back twice after recovery and visiting About, then Forward twice. This also checks that recovery leaves the original URL in browser history.

## Decision

Approved. Development can start on plan v2.
