---
task: api-foundation-fixes
artifact: review
round: 1
plan_version: 1
reviewed_commit: 95c7f36
verdict: approved
---

# Code review: api-foundation-fixes, round 1

## Reviewed

- `git diff main...95c7f36` covers 9 files, +558 / -10 lines. The whitespace check passed.
- Ubuntu WSL with Node 24.24.0. The web build passed. The API has no build script.
- API tests passed 21/21 with all six proxy keys unset and 21/21 with all six populated. Neither run skipped or cancelled tests. Web tests passed 50/50 in Europe/Bucharest. Both linters reported zero errors and warnings.
- The full branch adds 15 production lines in one API file and zero dependencies. Other changes cover tests, test support and task records. Branch and commit history conform to GIT-1/2.

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `88a6c3f` | 1. Capture both regressions | Independent HTTP cases and seeded proxy fixtures expose the original failures. Flushing reporter writes justified the focused rerun and preserves the output trap. |
| 2 | `962c5c6` | 2. Classify parser failures | Strict numeric status and type checks follow the late-response and 400/413 guards. |
| 3 | `14ae1ef` | 3. Isolate inherited proxies | The helper snapshots before clearing six keys. Explicit injections follow cleanup. Production Firestore validation remains unchanged. |
| 4 | `be80e1c` | 4. Verify restoration and rejection causes | A shared generator keeps cold and paired inputs aligned. Separate module instances isolate client caches. |

### Requirement checks

- R1–R3. Real JSON requests with ISO-8859-1 or x-marker return 415 with exact Romanian messages and respective codes `UNSUPPORTED_CHARSET` and `UNSUPPORTED_CONTENT_ENCODING`. Neither reaches the route. Four partial matches reach the throwing route and return safe 500s. Exact bodies, one method/status log per request and silent console checks protect request and exception details (JS-1/2, SEC-2).
- R4. UTF-8 and gzip each deliver the original object once. Health, startup, object and array parsing, the 102400/102401-byte boundary, 400/413/404/500 and both late-error paths pass (D13).
- R5–R6. Valid offline calls dispatch once with inherited proxies cleared. Nine combinations of absent, populated or mixed keys and success, throw or rejection verify presence, empty and populated values, both writers and the socket hook. Outer cleanup runs even if assertions fail.
- R7. Each single proxy with valid demo settings triggers `FIRESTORE_CONFIG` before dispatch on cold and cached clients without connections or output. Synchronous and asynchronous operation failures each enter once and yield sanitized `FIRESTORE_UNAVAILABLE`.
- R8. Each invalid target reaches validation with the expected inputs and no proxies. Its corrected counterpart dispatches once under the same ambient inputs. Collision, retry and client reuse checks pass (D16, TEST-1/2). No emulator or cloud access was required.

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| — | — | — | None | — | — |

## Previous findings

First review round.

## Tech debt

- No placeholders require a TODO or a row in `tech-debt.md`.
- No findings accepted as debt.

## Decision

Approved. Continue with task-testing.
