---
task: web-state
artifact: critique
round: 1
plan_version: 1
verdict: approved
---

# Plan critique: web-state, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | Confirmed v1. R1 T1/T9 cover startup and all three routes. R2 T2 checks fresh local defaults. R3 T3/T7 check independent writes and an already evaluated computed reader across navigation. R4/R5 T3/T4 cover exact IDs, null, both year limits and unchanged pairs on rejection. R6 T5/T7 check rollover, repeated reset and reactive updates. R7 T2/T6/T8 cover separate populated stores and a second boot. R8 T8–T10 cover request counts, retry and proxy behavior. |
| One logical increment; existing behavior keeps working | pass | Web only. Verified main.js, #app, route records and headings. App.vue retains its mount check, retry guard and persistent status outside RouterView. No changes to views, proxy or API. |
| Within the increment budget (files, lines, dependencies) | pass | Independent estimate of 30–45 changed lines across three production files (manifest, entry and store), excluding tests and generated lockfile. Pinia 4.1.1 is the sole new direct runtime dependency. Locked Vue 3.5.48 and @vue/devtools-api 8.2.1 satisfy its peers. TypeScript is optional and transitive nostics 1.4.0 already satisfies ^1.4.0. No Router 5.7.7 or Vite 8.4.6 upgrade needed. |
| Testable: essential tests mapped to requirements, commands given | pass | Verified jsdom configuration, App.test.js, proxy.test.js and both packages' scripts and lockfiles. The existing direct mount skips main.js. Explicit instances, Date restoration, listener and plugin disposal, fresh imports and failure cleanup address isolation. |
| Concise: under about 200 lines, snippets only for critical parts | pass | 153 lines. The snippet focuses on input guards and reset. |
| Follows `docs/standards/` (rule IDs) | pass | FE-1/FE-2, JS-1/JS-2, TEST-1/TEST-2 and GIT-1/GIT-2 align. SEC-1/SEC-2 boundaries remain intact. No CRUD, stored records or monetary operations. |
| Consistent with `docs/ARCHITECTURE.md` | pass | D9 filters only. D2 relative health request and D14 history remain intact. |
| No over-engineering | pass | One setup store and three actions. The second boot tests reload without production hooks or persistence. |
| Placeholders recorded, with what removes them | pass | None. Future consumers and ownership checks are outside this increment. |
| Snippets correct and secure | pass | Type checks precede trimming and range comparisons. Accepted strings retain whitespace. Rejections assign neither ref. Reset rereads getFullYear() locally. Verified Pinia exports and $pinia registration against 4.1.1. |
| Risks identified | pass | Direct writes bypass guards, so consumers use actions. Checking installed plugins before lookup prevents false positives. Bucharest midnight distinguishes local time from UTC. |

## Required changes

| ID | Plan section | Problem | Required change |
| --- | --- | --- | --- |
| — | — | None | None |

## Suggestions

- In T7/T8, choose a valid year distinct from the observed default so the year change and reset remain observable in future runs.

## Decision

Approved. Development can start. Installation and execution of the planned checks belong to development.
