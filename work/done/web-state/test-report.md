---
task: web-state
artifact: test-report
round: 1
tested_commit: 6ca1f2d
verdict: pass
---

# Test report: web-state, round 1

## Environment

- Ubuntu 24.04.5 LTS on WSL, Node 24.24.0 via `nvm use`, npm 11.21.3. Local Express and Vite, headless Chrome on Windows with a temporary profile. Synthetic filters in memory. No authentication, external services or database.
- Confirmed scope v1, plan v1 and approved review round 1. Reviewed commit `86b957b` is an ancestor of the tested commit. The diff excluding work was empty.

## Automated tests

- Clean installs with `npm --prefix api ci --prefer-offline` and `npm --prefix web ci --prefer-offline` passed. Web npm reported deprecated glob 13.0.7 and four moderate vulnerabilities. No dependency changes.
- `npm --prefix api test` passed 10, failed 0, skipped 0.
- `TZ=Europe/Bucharest npm --prefix web test -- --reporter=verbose` passed 50 across four files, failed 0, skipped 0. T1, T7 and T8 share one startup test.
- `npm --prefix web run build` passed with Vite 8.4.6. No API build script. Both package lint scripts passed with zero warnings and errors.
- `git diff --check main` passed. Production changes total 31 additions and one deletion across three web files. Only Pinia was added.

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes, main.test.js | pass, mounted plugins and three headings |
| T2 | yes, filters.test.js | pass, local year on either side of midnight |
| T3 | yes, filters.test.js | pass, exact ID, null and inclusive limits |
| T4 | yes, filters.test.js | pass, 8 invalid IDs and 12 invalid years preserved both fields |
| T5 | yes, filters.test.js | pass, repeated reset after rollover |
| T6 | yes, filters.test.js | pass, two populated instances |
| T7 | yes, main.test.js | pass, computed reader and fresh lookups across routes |
| T8 | yes, main.test.js | pass, one relative health GET per boot plus one retry |
| T9 | yes, App.test.js | pass, 17 navigation, response and retry cases |
| T10 | yes, proxy.test.js | pass, 8 proxy cases |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T1, T9, E1, E3 | pass |
| R2 | T2, E2, E5, E6 | pass |
| R3 | T3, T7, E2, E3, E6 | pass |
| R4 | T3, T7, E2, E7 | pass |
| R5 | T4, E2, E6 | pass |
| R6 | T5, T7, E6, E7 | pass |
| R7 | T2, T6, T8, E5, E6 | pass |
| R8 | T8-T10, E1-E5, E7, E8 | pass |

## Exploratory checks

Chrome checks used the installed Pinia through the store interface because there are no filter controls. Request counts came from browser resource timing.

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | Open and refresh /necunoscut/a with Express offline. Inspect mounted plugins. | Retain path, show fallback and retry, one fetch per load. | Both plugins present. Romanian missing page, no active link, failure and retry. One /api/health per load. | pass |
| E2 | Read defaults, set padded ID and 1000, then try a nonbreaking space and a numeric string year. | Local year initially, preserve exact valid pair on rejection. | Second lookup read null and 2027, then [" x ", 1000] before and after invalid actions. | pass |
| E3 | Follow fallback home, use Tab and Enter for Despre, then Back and Forward. | Correct active link and view, no new fetch or state loss. | Home and About alternated with the correct active links. Failure and padded pair persisted with one fetch. | pass |
| E4 | Start Express and click retry once. | Recover without resetting filters. | Romanian success replaced failure and button. Two total health fetches, same pair. | pass |
| E5 | Fully reload /despre with populated filters and reacquire store. | Fresh state on same route. | About rendered, null and 2027, one successful health fetch. | pass |
| E6 | Use a separate Node script with two Pinia instances and a computed reader. Change A, try boxed string and BigInt, reset across Bucharest midnight. | Reactive independent updates, invalid values ignored, new local year on reset. | Reader saw null and 2035, padded A then 1987, unchanged after rejection, null and 2036 after reset. B stayed at B and 2011. | pass |
| E7 | Open /apix/health, set Z and 9999, clear ID, repopulate and reset. | SPA fallback, independent clear and full reset. | Missing page, Z and 9999, null and 9999, null and 2027. One health fetch. | pass |
| E8 | Request /health on 3000 and 3101, /api/health on 5173 and 3000, /api/missing on 5173. | Direct and proxied health succeed, wrong routes return JSON 404. | Exact {"status":"ok"} with 200 for all three health paths, GET 200 logged on 3101. Both wrong routes returned 404 NOT_FOUND in Romanian. | pass |

Stopped all test servers, closed Chrome and removed its temporary profile. No persistent test records.

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| None new. TD-web-foundation-1 and KI-web-foundation-1 remain unchanged. | |

## Decision

Pass. All eight requirements were verified. Continue with task-gitops.
