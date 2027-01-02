---
task: api-foundation-fixes
artifact: test-report
round: 1
tested_commit: d23fe8e
verdict: pass
---

# Test report: api-foundation-fixes, round 1

## Environment

- Ubuntu 24.04 WSL2, Linux 6.18.58.1, Node 24.24.0 via nvm use, npm 11.21.3. Local HTTP and synthetic offline Admin callbacks only. No database operations, emulator, cloud or credentials required.
- Clean branch api-foundation-fixes. Review round 1 approved 95c7f36. The diff through d23fe8e excluding work/ was empty. No previous test report.

## Automated tests

- Offline clean installs passed with npm --prefix api ci --include=optional (344 packages) and npm --prefix web ci (198). npm flagged deprecated node-domexception and glob and uncovered install scripts for @firebase/util and protobufjs. No dependency or lockfile changes.
- npm --prefix web run build passed. No API build script exists.
- npm --prefix api test passed 21/21 with all six proxy keys unset and 21/21 with HTTP_PROXY, HTTPS_PROXY, GRPC_PROXY and their lowercase forms inherited together at distinct loopback ports 1–6. Zero failures, skips, cancellations or TODOs in either run.
- TZ=Europe/Bucharest npm --prefix web test passed 50/50 across four files, zero failed or skipped. npm --prefix api run lint and npm --prefix web run lint passed with zero errors and warnings.
- Checked plan assertions against the executed tests. The development log records both original 500s and inherited proxy failures before correction. No historical checkout or mutation run.

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes, app.test.js | pass, exact charset 415 before dispatch |
| T2 | yes, app.test.js | pass, exact encoding 415 before dispatch |
| T3 | yes, app.test.js | pass, four partial matches reached the route and returned safe INTERNAL_ERROR 500. T1–T3 logged only method and status once, with silent console.error |
| T4 | yes, app.test.js | pass, UTF-8 and gzip each echoed the object once |
| T5 | yes, app.test.js and server.test.js | pass, health, ports, arrays, objects, size limit, 400/413/404/500, logs and both late errors |
| T6 | yes, firestore.test.js | pass, clean callback entry and one dispatch in both environments |
| T7 | yes, firestore.test.js | pass, three proxy states × three exits restored values, presence and hooks |
| T8 | yes, firestore.test.js | pass, six individual proxies rejected cold and cached without dispatch, connections, writes or detail disclosure |
| T9 | yes, firestore.test.js | pass, sync and async failures entered once each and returned sanitized FIRESTORE_UNAVAILABLE |
| T10 | yes, firestore.test.js | pass, 52 invalid rows across two ambient settings rejected before dispatch, each proxy-free corrected control dispatched once |
| T11 | yes, firestore.test.js | pass, quiet imports, foreign app isolation, retry and owned client reuse |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T1, E2 | pass |
| R2 | T2, E3 | pass |
| R3 | T1–T3, E2–E4 | pass |
| R4 | T4–T5, E1, E4 | pass |
| R5 | T6, T11, both API runs, E5 | pass |
| R6 | T7, E5 | pass |
| R7 | T8–T9, E6–E7 | pass |
| R8 | T8, T10–T11, E6–E7 | pass |

## Exploratory checks

Ports 3000 and 5173 were occupied by existing FiscalDesk processes. Used those only for README routing smoke checks. Started the tested API separately on port 3101 and stopped it after probing. All library checks ran in a disposable Node process with offline guards and Admin cleanup. No persistent fixtures.

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | GET direct and proxied health, direct /api/health, proxied /api/missing and /apix/health | Public health succeeds, prefix stripped only by Vite, /apix stays local | Both direct ports and Vite returned 200 with only status ok. Two JSON 404s and HTML 200 respectively | pass |
| E2 | POST nonempty JSON to an unknown path with ISO-8859-1, query and bearer markers | R1 JSON before 404 | 415 UNSUPPORTED_CHARSET, “Setul de caractere al cererii nu este acceptat.” | pass |
| E3 | Separate POST with x-marker encoding | R2 JSON before 404 | 415 UNSUPPORTED_CONTENT_ENCODING, “Codificarea conținutului cererii nu este acceptată.” | pass |
| E4 | POST malformed JSON and gzip arrays expanding to 102401 and 102400 bytes on a missing route | 400, 413, 404 with safe logs | INVALID_JSON 400, PAYLOAD_TOO_LARGE 413, NOT_FOUND 404. One method/status line per response throughout E2–E4, no markers | pass |
| E5 | Seed mixed proxies and NO_PROXY=*, change keys inside offline, return, throw or reject after a microtask | Six keys absent inside, identical environment and hooks afterward | All three full snapshots and writer/socket identities matched. Both exceptions preserved identity | pass |
| E6 | Inject each proxy alone with wildcard bypass before and after valid initialization | Reject all twelve without callback | FIRESTORE_CONFIG, “Configurarea Firestore este invalidă.” No output or connection attempts | pass |
| E7 | Add trailing space to project then host separately, restore, throw and reject inside operations, reuse client | Configuration failures before entry, operation failures after entry, successful recovery | Both invalid settings rejected. Both operations yielded FIRESTORE_UNAVAILABLE, “Serviciul de stocare nu este disponibil.” Five total entries including three successful controls | pass |

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| Existing npm install warnings listed above. No observed runtime impact in these checks. | Low |

## Decision

Pass. Continue with task-gitops.
