---
task: web-router
artifact: review
round: 1
plan_version: 2
reviewed_commit: c901df6
verdict: approved
---

# Code review: web-router, round 1

## Reviewed

- `git diff main...c901df6` covers 14 files, +702 / -49 lines. The merge base is main at `3e20d67`. The diff passes the whitespace check.
- Clean web-router branch, confirmed scope v1, approved critique for plan v2 and completed development log. The seven task commits follow GIT-1 and GIT-2 through review. Only the log and debt record follow the last implementation commit.
- Independent review run in Ubuntu WSL with Node 24.24.0 and npm 11.21.3. Vite build passed. No API build script. Web 25/25 and API 10/10 passed, zero failures. Both ESLint runs reported zero errors and warnings.
- Production changes total 62/300 lines (+59 / -3) in 7/10 files including the manifest. Tests, documentation and the generated lockfile are excluded. One new direct runtime dependency out of one allowed. Plan length is 159/200 lines including frontmatter.

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `56714de` | 1. Wire routes and views | Conforms. Explicit JavaScript records, static imports, three views and isolated initial route tests. The About paragraph split preserves both limitations. |
| 2 | `4370b4e` | 2. Add navigation and protect connection continuity | Conforms. Navigation and status stay outside RouterView. Tests exercise real links and preserve regression coverage. |

### Acceptance and evidence

The review compared M1–M5 in the development log with the implementation and T1–T6. Native browser observations come from that log. The review did not repeat the successful browser session.

| Scope | Result | Evidence |
| --- | --- | --- |
| R1 | Pass | main.js installs HTML5 history before mount. T1 checks both directions, headings, investment tracking, D212 preparation and both disclaimers. M2 records two Back and two Forward steps after recovery and About, including the original miss as suggested in critique. No extra document load. |
| R2 | Pass | Absolute entry script and Vite SPA handling support direct loads. T1 checks initial routes. M1 records opening and refreshing both known paths on 5173. |
| R3 | Pass | The final catch-all renders in place. T2 checks the nested URL, exact heading and separate recovery link to /. M1 and M5 cover nested entry and the similar /apix/health prefix. |
| R4 | Pass | Labelled native links wrap and have offset focus outlines. Bold underline follows exact aria-current. T1 and T2 check one current link or none on a miss. M2 covers Tab, Enter and fit at 360 and 1366 CSS px. |
| R5 | Pass | App retains its Composition API mount hook, live status and failure-only retry. T1–T4 check node identity, one relative GET per load, strict response validation, private error suppression and synchronous duplicate retry prevention. M3 records recovery with one more GET. |
| R6 | Pass | Express and Vite are unchanged. Only Fetch targets /api. T5 checks segment boundaries and a single rewrite preserving encoded and repeated query values. T6 checks Express JSON. M4 records health 200 and /api/missing JSON 404 even with HTML Accept. |
| R7 | Pass | Each render creates a real router and fresh memory history, awaits initial navigation and mounts App. Clicks flush pending work. Cleanup unmounts and restores globals and mocks. All review checks passed (TEST-1, TEST-2). |

The small route table and template-only views follow JS-1, JS-2 and FE-1. The connection ref belongs to App alone. No store, guards or additional routing layers are needed. D2 and FE-2 remain intact. No private data, credentials, protected resources or raw HTML rendering were introduced (SEC-1, SEC-2).

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| — | — | — | None | — | None |

## Previous findings

First review round. No previous findings.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`. None were introduced.
- Accepted as debt in this review: none.
- The manifest pins vue-router 5.7.7. Lockfile additions and development flag changes follow its dependencies and optional peers. No existing package was removed or upgraded. Vue 3.5.48 and Vite 8.4.6 remain locked.
- KI-web-foundation-1 and TD-web-foundation-1 remain open. The four previously reported moderate entries concern unchanged development tooling (glob, minimatch, editorconfig and js-beautify). No routing impact identified. This assessment compares repository evidence and lockfiles. No new audit or automatic fix was run.

## Decision

Approved. Continue with task-testing.
