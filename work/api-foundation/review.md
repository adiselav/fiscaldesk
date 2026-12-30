---
task: api-foundation
artifact: review
round: 1
plan_version: 1
reviewed_commit: 88c4b25
verdict: changes-requested
---

# Code review: api-foundation, round 1

## Reviewed

- `git diff main...88c4b25`: 12 files, +2408 / -0 lines
- build: none; test: 8 passed, 0 failed; lint: no problems
- WSL with Node 24.24.0 and npm 11.21.3. The API tests exited naturally. ESLint passed with zero warnings. No web package exists. An offline npm ci dry run checked lockfile consistency. A fresh install was not repeated in review.
- Production changes total 83 additions and 0 deletions in 4 files. The manifest contributes 16 lines, ESLint configuration 12, app.js 38 and server.js 17. Excluded 143 test lines, 352 documentation lines and the generated 1830-line lockfile. Express 5.3.0 is the only new direct runtime dependency. ESLint 10.17.0 is development-only. All three caps pass (300 lines, 10 files, 1 dependency).
- The eight commits on api-foundation follow GIT-1 and use the same task slug for branch and evidence (GIT-2). The 163-line plan fits the limit. No frontend, external services, credentials or unrelated changes appear in the diff.

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `e5c222f` | 1. Set up the package | R8. Independent private ES module package, locked versions, named application exports and strict lint gate match D1 and JS-1. |
| 2 | `471822d` | 2. Assemble the HTTP pipeline | R3?R5, R7. Health returns the exact public JSON. Parsing precedes routing. Tests check objects, arrays, 102400 bytes and direct /api/health returning 404. Compatible with FE-2. The finish listener records the final status once. See F1 for a separate log path. |
| 3 | `69a0b60` | 3. Contain errors | R4, R6?R8. Malformed and 102401-byte bodies take precedence over 404. Exact Romanian messages and stable codes cover all four statuses (JS-2). The approved headersSent branch itself causes F1. |
| 4 | `888954c` | 4. Start only from the entry point | R1?R2. Numeric port validation, silent default, fixed warning and guarded startup conform. Tests restore PORT, retry collisions and close listeners. |

All four increments match the plan. Both critique suggestions were implemented. Real HTTP tests use isolated synthetic data (TEST-1). The console check only covers an exception before any response is sent (TEST-2).

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | major | `api/src/app.js:27`, `api/test/app.test.js:71-84` | After headers are sent, forwarding the original exception to Express exposes its message and stack on stderr. This violates R7 and can disclose private values embedded in errors. | SEC-2, TEST-2 | Handle late failures without forwarding private errors to the default logger or writing a second response. Leave completed responses intact and safely terminate incomplete ones. Add a regression test for a marked exception after completion, checking the single method/status log and absence of delayed error output. |

Reproduced with the existing router injection under `NODE_ENV=production`. A synthetic GET handler sent `res.json({ ok: true })` and immediately threw an error containing `synthetic-late-marker`. The client received 200 and the logger recorded `GET 200`. Express also printed the marker and stack via its deferred error callback. The regression test should allow that callback to run before checking the console and use a non-test Express environment. The built-in health handler did not trigger this failure.

## Previous findings

None. This is the first review.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes, no placeholders found.
- Accepted as debt in this review: none

## Decision

changes-requested. Return F1 to task-development for correction and regression coverage before another review.
