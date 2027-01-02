---
task: firestore-access
artifact: test-report
round: 1
tested_commit: 3f424a5
verdict: pass
---

# Test report: firestore-access, round 1

## Environment

- 2027-01-02, Ubuntu 24.04 WSL2, Node 24.24.0 via nvm, npm 11.21.3, Temurin 25.0.5.1+2, Firebase CLI 16.0.1 and cached Firestore emulator 1.23.0.
- Clean firestore-access branch, confirmed scope v1, plan v2, development round 2 complete. Review round 2 approved 5c23671. Git diff to 3f424a5 excluding work was empty.
- Clean environment, synthetic data only, demo-fiscaldesk (default) on 127.0.0.1:8080. No real credentials, cloud project or billing. Local results do not establish deployment behavior.

## Automated tests

- Offline npm ci with the api and web prefixes installed 344 and 198 packages respectively, including API optional dependencies. npm ls confirmed Admin 14.7.0, Firebase 13.5.1 and rules-unit-testing 6.0.0. No manifest or lock changes. npm reported deprecated node-domexception and glob plus API install-script notices. No online audit.
- npm --prefix api test passed 14/14. TZ=Europe/Bucharest npm --prefix web test passed 50/50 across four files. Both npm run lint commands passed with zero warnings and errors. npm --prefix web run build passed. No API build script exists.
- node --test api/integration/unavailable.js passed 1/1 before emulator startup. Firebase emulators:exec ran node --test api/integration/firestore.js with 33/33 passing including parent tests. Zero failures, cancellations or skips across all suites.

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes | Pass. Silent storage, app and server imports without sockets or listeners. |
| T2 | yes | Pass. Missing, blank, padded, malformed and alternate project or endpoint rejected before dispatch and connection. |
| T3 | yes | Pass. Synthetic ambient project, Firebase config and missing credential path could not repair invalid settings. Sync throw and async rejection each entered once and produced only the exact safe unavailable error without cause, marker leakage, output or sockets (C2). |
| T3a | yes | Pass. All six lower/uppercase gRPC, HTTPS and HTTP proxy keys rejected cold and warm with FIRESTORE_CONFIG, no callback, output or connection (C1). |
| T4 | yes | Pass. Admin created a UUID document, read exact contents, deleted and confirmed absence. Cached project and host guards rejected changes. Read recovered after proxy checks. |
| T5 | yes | Pass. Inspected all 30 named denials and Admin comparisons. Child reported Removed CLI Hub in test child. Explicit endpoint retained, no other socket target (C4). |
| T6 | yes | Pass in 42.31 s. One callback, local refusal during get, actual SDK rejection, zero successful or foreign connections. Normal exit 0, empty stderr and only FIRESTORE_UNAVAILABLE Serviciul de stocare nu este disponibil. on stdout (C3). |
| T7 | yes | Pass. Exact health JSON, parsing, 100 KiB boundary, 400/404/413/500, safe logs and late failures. |
| T8 | yes | Pass. PORT validation, listener and health without Firebase. |
| T9 | yes | Pass. Connection, navigation, proxy, startup and filters. |
| F1 | yes | Pass. Identical options and reserved name rejected silently without dispatch or sockets. Foreign app and configurable client retained identity. Owner cleanup enabled retry and reuse of a distinct owned client. |

Before T6, checked installed versions and traced Firestore 9.4.1 get through getAll and DocumentReader to BatchGetDocuments. No reader restart without progress. Firestore API 0.7.1 sets a 300 s RPC deadline and 600 s budget. GAX 6.18.1 leaves server streaming retries opt-in and delegates to retry-request 9.2.0 with two no-response retries and a 600 s window. grpc-js 1.14.7 enforces deadlines. Five outer attempts including a final RPC per window and jitter give 5 ? 900 + 12.1875 = 4512.1875 s. Preserved the 4633 s watchdog including 120 s margin. No shorter limit or forced rejection.

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T4, F1, E1 | pass |
| R2 | T2, T3, T3a, T4, E2 | pass |
| R3 | T3, T6 | pass |
| R4 | T5, E3, E4 | pass |
| R5 | T1, T7?T9, E5?E7 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | Trap sockets and issue eight concurrent calls against a foreign reserved app with a different project. Remove it as owner and retry concurrently. | Reject all collisions, then share one legitimate client. | Eight unavailable errors, zero entries, foreign identity intact. Eight retries shared one client and one demo app. Registry empty after teardown. | pass |
| E2 | Set a whitespace HTTP_PROXY and NO_PROXY=* between cached call and dispatch, then remove the proxy. | Reject before callback and recover. | FIRESTORE_CONFIG, zero entries, same client reused after restoration. | pass |
| E3 | Inspect v2 recursive denial and CLI startup. Send anonymous curl GET to accounts/manual-probe without proxy. | Checked-in rules load and deny access. | No load warnings. HTTP 403 PERMISSION_DENIED, false for get at line 5. | pass |
| E4 | Inspect T5 get, list, create, update and delete for anonymous and simulated owner-a on accounts, transactions and nested account notes. | Exact permission-denied and unchanged state every time. | 15/15 per identity. Admin verified original owner data and absent second target before and after each attempt. Fixture cleanup and context shutdown succeeded. | pass |
| E5 | Request health directly on 3000 and 3101 and through Vite /api/health. Check direct /api/health, proxied /api/missing and /apix/health. | Health works without settings, API errors stay JSON and unrelated prefix reaches SPA. | 200 {"status":"ok"}, two Romanian NOT_FOUND 404s and HTML 200 respectively. API logged method and status only. | pass |
| E6 | Use Chromium Tab/Enter, Back/Forward, load /necunoscut/a and select home. | Navigation preserves health state and unknown path offers recovery. | One health request through history navigation. Romanian missing page and link home worked. | pass |
| E7 | Stop API, reload, restart and retry in Chromium. | Romanian failure then success without another reload. | Expected local proxy refusal, failure message and successful manual retry. | pass |

Ran E6?E7 with installed Playwright after interactive browser initialization failed. Used temporary links to the repository configuration, rules and API to isolate emulator logs. Removed temporary files and stopped Express, Vite, Firestore and the CLI services. Final listener inspection found no test ports open.

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| No new issues | |

## Decision

Pass. All five acceptance criteria met.

Next: task-gitops
