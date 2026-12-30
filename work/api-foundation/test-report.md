---
task: api-foundation
artifact: test-report
round: 1
tested_commit: a7645b7
verdict: pass
---

# Test report: api-foundation, round 1

## Environment

- Ubuntu 24.04.5 LTS on WSL2, Node.js 24.24.0 selected with `nvm use`, npm 11.21.3. Local HTTP and synthetic data only. No storage or external application services.
- Branch `api-foundation` was clean. Round 2 approved `242dac0`. The output of `git diff 242dac0 HEAD -- . ':!work'` was empty at `a7645b7`.

## Automated tests

- `npm --prefix api ci` installed 143 packages from the committed lockfile. `npm --prefix api test` exited naturally with 10 passed, 0 failed, 0 skipped and 0 cancelled (TEST-1).
- `npm --prefix api run lint` exited successfully with 0 errors and 0 warnings. No API build script or web package exists. Web checks, proxy routing and protected endpoint checks are outside this task.
- Plan IDs group assertions across both test files and package commands. T8 shares the HTTP cases with T3-T7 (TEST-2).

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes, server.test.js | pass, silent default, 1, 03001, 65535 and a live nondefault listener using PORT |
| T2 | yes, server.test.js | pass, 12 invalid strings each selected 3000 with exactly one fixed warning |
| T3 | yes, app.test.js | pass, unauthenticated 200, JSON content type and exact health object |
| T4 | yes, app.test.js | pass, parsed objects and arrays matched the originals through 102400 bytes |
| T5 | yes, app.test.js | pass, malformed and oversized JSON took precedence over 404 |
| T6 | yes, app.test.js | pass, both unknown GET paths and a valid JSON POST returned 404 |
| T7 | yes, app.test.js | pass, exact JSON errors for 400, 413, 404 and 500, including a marked exception carrying status 400 |
| T8 | yes, app.test.js | pass, one method and numeric status pair per completed request, no private markers |
| T9 | yes, package scripts and lockfile | pass, clean install, natural test exit and strict lint |

Both F1 regressions passed in production-mode HTTP fixtures. A late exception preserved the completed JSON and single GET 200 log. After the client read a partial body, the next read failed with TypeError before timeout and no completion log appeared. Neither case emitted console.error after deferred callbacks ran.

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 Configured and default ports | T1, E1, E2 | pass |
| R2 Invalid port fallback | T2, E3 | pass |
| R3 Public health | T1, T3, E1-E3 | pass |
| R4 JSON parsing and byte limit | T4, T5, E5-E7 | pass |
| R5 Unmatched routes | T6, E4, E5 | pass |
| R6 Safe JSON errors | T5-T7, E4-E7 | pass |
| R7 Safe completion logs | T8, F1 regressions, E8 | pass |
| R8 Independent API checks | T9 | pass |

## Exploratory checks

Started `npm --prefix api run dev` in the background for each configuration. Used curl with response headers on localhost. E4-E7 used the E1 server. The expected health body was exactly `{"status":"ok"}`.

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | Unset PORT and GET /health on 3000 | Public 200 JSON without warning | Exact health JSON, 200, no warning | pass |
| E2 | Set PORT=3101 and GET /health on 3101 | Public 200 JSON without warning | Exact health JSON, 200, no warning | pass |
| E3 | Set PORT=invalid and GET /health on 3000 | One fixed warning and 200 JSON | One “PORT este invalid. Se folosește portul 3000.” and exact health JSON, 200 | pass |
| E4 | GET /api/health directly | 404 NOT_FOUND | 404 NOT_FOUND with the planned Romanian message | pass |
| E5 | POST a 102400-byte JSON array to an unknown path | Parsing succeeds, routing returns 404 | 404 NOT_FOUND | pass |
| E6 | Increase the valid array to 102401 bytes | Parser rejects with 413 | 413 PAYLOAD_TOO_LARGE | pass |
| E7 | POST incomplete JSON to the same path | Parser rejects with 400 | 400 INVALID_JSON | pass |
| E8 | Inspect responses and server output for synthetic path, query, bearer and body markers | Fixed errors and only method/status per completed request | All seven requests logged once each. No markers or internal details appeared in logs or JSON | pass |

Stopped each server after use. No listeners remained on 3000 or 3101. Payloads were streamed in memory. The 500 and late failures used the test router only.

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| None | |

## Decision

pass. All planned checks and acceptance criteria passed. No checks were blocked or left unverified. Continue with task-gitops.
