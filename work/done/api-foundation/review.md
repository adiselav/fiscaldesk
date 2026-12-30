---
task: api-foundation
artifact: review
round: 2
plan_version: 1
reviewed_commit: 242dac0
verdict: approved
---

# Code review: api-foundation, round 2

## Reviewed

- `git diff main...242dac0` covers 13 files, +2522 / -0 lines. `git diff --check main...HEAD` passed.
- In Ubuntu WSL, `nvm use` selected Node 24.24.0 and npm 11.21.3. All 10 API tests passed with natural exit. ESLint reported 0 errors and 0 warnings. No API build script or web package exists.
- The development log records a clean install and three npm startup probes. Dependencies and startup are unchanged since round 1, so those checks were not repeated.
- The manifest, lint configuration, application and entry point total 16 + 12 + 42 + 17 = 87 production lines across 4 files. Tests, documentation and the generated lockfile are excluded. Express 5.3.0 is the sole direct runtime dependency. ESLint 10.17.0 is development-only. All limits pass (300 lines, 10 files, 1 dependency).
- The 163-line plan and all 11 branch commits follow the task structure and Git conventions (GIT-1, GIT-2). No frontend, protected data, credentials, external service configuration or unrelated changes appear in the diff.

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `e5c222f` | 1. Set up the package | R8. Independent ES module package, locked dependencies and four lint rules with a zero-warning gate match D1 and JS-1. |
| 2 | `471822d` | 2. Assemble the HTTP pipeline | R3-R5, R7. Public health returns exact JSON. Objects and arrays reach the test router through 102400 bytes. Unmatched routes including direct /api/health return 404 (FE-2). Logging starts before parsing and records only method and final status on finish. |
| 3 | `69a0b60` | 3. Contain errors | R4, R6-R7. Malformed and 102401-byte bodies trigger 400 and 413 before routing. Tests check exact codes and Romanian messages including 404 and 500. A misleading status alone cannot override 500 (JS-2). Increment 5 addresses late errors. |
| 4 | `888954c` | 4. Start only from the entry point | R1-R2. Decimal validation covers boundaries, leading zeros and invalid forms. Missing PORT defaults silently. Invalid input produces one fixed warning. The listener test restores PORT, bounds collision retries and closes the server. |
| 5 | `96914e7` | F1, step 3 | R7-R8. The justified deviation removes forwarding after headers. The local lint exemption preserves Express error middleware arity. Real HTTP tests cover both late failure paths (SEC-2, TEST-1, TEST-2). |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| None | - | - | No new findings. | - | - |

## Previous findings

F1 (major, round 1 at `b7d5a34`) is fixed in `96914e7`. At `api/src/app.js:28-31`, the handler returns without forwarding the exception or writing again. It preserves ended responses and destroys only unfinished ones without passing the error to the socket.

Both production-mode regressions in `api/test/app.test.js:93-131` passed. The completed response retains its exact JSON and one GET 200 log. The partial case waits for the client to read the first chunk, then requires a stream TypeError and no completion log. A timeout cannot satisfy that assertion. Both tests allow deferred callbacks to run and verify zero console.error calls. The original eight tests also passed.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes, no placeholders found.
- Accepted as debt in this review: none

## Decision

approved. All R1-R8 are covered. No blocker or major finding remains. Continue with task-testing.
