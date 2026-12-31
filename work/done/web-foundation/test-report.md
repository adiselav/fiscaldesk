---
task: web-foundation
artifact: test-report
round: 1
tested_commit: 27eb95d
verdict: pass
---

# Test report: web-foundation, round 1

## Environment

- Ubuntu 24.04.5 LTS in WSL, nvm use, Node 24.24.0 and npm 11.21.3. Headless Chrome 159.0.8154.113 on Windows used a temporary profile, disabled cache and 450 ms latency.
- Local Vite and Express, synthetic inputs only. No persistent storage, credentials or Firebase. npm registry for installation and audit.
- Clean web-foundation branch. Confirmed scope v1 and plan v1 unchanged since 0b00b41. Critique and review approved in round 1. Git diff from reviewed 29f0bf5 to HEAD excluding work was empty.
- Historical evidence only for generator provenance: dev-log records create-vue 3.20261210.1 with --bare --vitest. No regeneration. Results below are independent of prior suite and browser results.

## Automated tests

- Ran npm --prefix web ci (183 packages) and npm --prefix api ci (143). One non-interactive run per suite after installation.
- npm --prefix web test (Vitest 5.1.2) passed 21/21 across two files. npm --prefix api test (node:test) passed 10/10 across both existing files. Total 31 passed, 0 failed, 0 skipped.
- npm --prefix web run lint and npm --prefix api run lint each passed with --max-warnings 0, zero errors and zero warnings. npm --prefix web run build passed with Vite 8.4.6, 11 modules and untracked-by-design dist output. No API build script.

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes, App.test.js | pass, one relative Fetch on mount, pending then exact success without retry |
| T2 | yes, App.test.js | pass, all 11 failures including network rejection, 201/204/404/500, invalid JSON, null, array, missing/wrong/extra fields. No private marker rendered |
| T3 | yes, App.test.js | pass, two synchronous clicks start one new request. Three calls total through repeated failure and recovery |
| T4 | yes, proxy.test.js | pass, 8 cases using the actual server config including target, strict port, segment boundaries and query bytes |
| T5 | yes, app.test.js and server.test.js | pass, 10 API regressions including public health, prefixed 404 and default port |
| T6 | yes, manual | pass, clean install, scripts above and E1 |
| T7 | yes, manual | pass, E2-E6 |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T6, E1 | pass |
| R2 | T1, E3 | pass |
| R3 | T4, T5, E2-E4, E6 | pass |
| R4 | T4, E2 | pass |
| R5 | T1, T2, E3-E6 | pass |
| R6 | T3, E4-E6 | pass |
| R7 | T1-T6, E7-E8 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | Compare npm --prefix web pkg get dependencies, lock root, installation and entry points | Vue alone, JS Composition API | Both specify vue ^3.5.47, installed 3.5.48. One createApp mount, script setup, ref and onMounted. 155 production additions in 7 files, no API diff | pass |
| E2 | Unset PORT, start both dev scripts, curl /api/health on 5173 and 3000, /health on 3000 and /api/api/health?probe=1 on 5173 | Proxy strips one segment, direct prefixed path fails | In order 200, 404, 200, 404 with matching Express GET logs. Both 200 bodies exactly {"status":"ok"}, both 404 bodies NOT_FOUND with Romanian text | pass |
| E3 | Load localhost:5173 at 1366 and 360 px, inspect rendered DOM and Network | Readable pending then success, one GET per load, no overflow | Romanian document, main heading FiscalDesk, persistent status with planned Romanian pending and success text, no button. Scroll widths 1366 and 360 respectively. One GET /api/health per load, exact 200 JSON and two matching Express GET 200 entries | pass |
| E4 | Stop Express and reload at 360 px | Safe failure with retry | One GET, pending without button then 502 with only planned Romanian error and retry. Vite reported connection refusal at /health on port 3000 | pass |
| E5 | Tab to retry and activate with Enter during outage | Visible focus, single attempt, retry returns | Native button received 3 px solid blue outline. One GET, no button while pending, 502 restored error and retry, width stayed 360 | pass |
| E6 | Restart Express with the failed page open and click retry | Recover without reload | One GET, pending without button, Express GET 200 and browser 200 with exact JSON. Romanian success without retry | pass |
| E7 | Run API with PORT=3101 then invalid and GET /health | Explicit port then fallback with one warning | Exact 200 JSON on 3101 then 3000, one Romanian warning only for invalid value | pass |
| E8 | POST synthetic JSON arrays of 102400 and 102401 bytes then incomplete JSON to an unknown path with path, query, bearer and body markers | 404, 413, 400 without disclosure | NOT_FOUND, PAYLOAD_TOO_LARGE and INVALID_JSON with Romanian messages, method/status logs only and no markers | pass |

T4 verified /api/api/health?probe=1 becomes /api/health?probe=1, encoded values and repeated keys survive, and /apix/health and /other/api/health remain unchanged. Express omits URLs from logs, so exact query preservation is established at the rewrite boundary.

The browser harness initially omitted Enter text and later waited for a process label absent from the socket listing. Resumed the affected checks with a complete key event and listener detection, recreating the failed page as needed. Accessibility checks covered semantics, focus, keyboard activation and layout. Authentication and stored-data cases do not apply. Temporary Chrome profiles removed and ports 3000, 3101 and 5173 verified free.

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| Accepted F1 / TD-web-foundation-1 remains open. Web ci warned about deprecated glob 13.0.7. Current npm audit reported four moderate development entries (glob, minimatch, editorconfig, js-beautify), versus five at review. It now suggests npm audit fix and lists two additional glob advisories GHSA-ph72-6qx5-m2gq and GHSA-w4g8-mp59-hhc3. Compatibility of the suggestion was not tested. No fixes or lock changes applied. Web audit --omit=dev and API ci reported zero vulnerabilities. | minor review finding, moderate npm severity |

## Decision

pass. All seven acceptance criteria and planned checks passed. Continue with task-gitops.
