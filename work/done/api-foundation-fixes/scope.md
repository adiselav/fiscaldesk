---
task: api-foundation-fixes
artifact: scope
version: 1
status: confirmed
branch: api-foundation-fixes
roadmap_item: new
---

# Scope: JSON request errors and offline Firestore test isolation

## Goal

Give API callers actionable errors for unsupported JSON representations and let developers run offline Firestore tests reliably in shells with proxy settings.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Report unsupported JSON charsets before routing. | A real HTTP request with a nonempty JSON body and charset=iso-8859-1 returns 415 with exactly {"code":"UNSUPPORTED_CHARSET","message":"Setul de caractere al cererii nu este acceptat."} as JSON. |
| R2 | Report unsupported content encodings before routing. | A separate JSON request with a body and Content-Encoding: x-marker returns 415 with exactly {"code":"UNSUPPORTED_CONTENT_ENCODING","message":"Codificarea conținutului cererii nu este acceptată."} as JSON. |
| R3 | Prevent false 415s and disclosure. | HTTP tests verify zero route entries for R1–R2, one method/status log per response, no leaked markers and safe 500s for unrelated exceptions carrying only status 415 or a recognized type with the wrong status. |
| R4 | Preserve existing HTTP behavior. | Supported UTF-8 and gzip JSON reach the test route, and health, object/array parsing, the 100 KiB boundary, 400/413/404/500, logging and late-error tests still pass. |
| R5 | Isolate inherited HTTP_PROXY, HTTPS_PROXY and GRPC_PROXY and their lowercase forms inside offline tests only. | With all six synthetic values inherited together and with none set, the ordinary API suite passes without manual cleanup, all six keys are absent at offline entry and valid settings reach the callback. |
| R6 | Restore the test environment on every exit. | Automated checks compare original key presence and values including absent, empty and populated keys after success, throw and rejection, with streams and socket guards restored. |
| R7 | Keep intentional failures distinguishable. | With valid demo settings each proxy injected alone still causes FIRESTORE_CONFIG without callback, connection or output, while sync and async operation failures each enter once and yield FIRESTORE_UNAVAILABLE. |
| R8 | Prevent ambient proxies from masking invalid settings. | Under inherited proxies, tests verify each invalid project or host case runs proxy-free, rejects before dispatch and passes with the same settings corrected, with collision, retry and cached-client protections intact. |

## Out of scope

- Frontend, new routes, Task 06, production Firestore changes, emulator configuration changes, cloud access, upgrades and edits to completed evidence.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Match parser type and status | Distinct remedies | Two public codes | Chosen |
| One generic 415 code | Smaller contract | Callers cannot distinguish causes by code | Rejected |
| Isolate in the offline helper | Preserves explicit injections | Requires reliable cleanup | Chosen |
| Clean only the test launcher environment | Simple for one command | Direct runs stay vulnerable to inherited settings | Rejected |

Sources:

- [Express parser errors](https://expressjs.com/en/resources/middleware/body-parser/#errors), [Node environment](https://nodejs.org/docs/latest-v24.x/api/process.html#processenv), [child processes](https://nodejs.org/docs/latest-v24.x/api/child_process.html)
- [Task 01 evidence](../done/api-foundation/test-report.md), [Task 05 evidence](../done/firestore-access/test-report.md)

## Constraints and assumptions

- During task-doc-updates, record this corrective increment separately as done with its PR, preserving Tasks 01–20.

- Ubuntu WSL, Node 24.24.0, Express 5.3.0, body-parser 2.4.0, JavaScript and node:test. Keep loopback-only demo restrictions, cold and warm proxy checks and offline network/output traps.
- Require automated regressions that expose both original defects, passing existing tests and API lint with zero warnings. Apply JS-2, SEC-2, TEST-1/2 and GIT-1/2.

## Impact

- Code areas touched: api/src/app.js, api/test/app.test.js, api/integration/support.js and api/test/firestore.test.js.
- Blast radius: low, limited to two parser errors and shared test setup.
- Increment budget: estimated 10–35 production lines in one file, zero new dependencies, within 300 lines and 10 files.

## Split and placeholders

No split or placeholders needed.

## Follow-ups

- None. Task 06 remains next in the approved sequence.

## Open questions

- None
