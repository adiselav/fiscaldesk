---
task: web-state
artifact: review
round: 1
plan_version: 1
reviewed_commit: 86b957b
verdict: approved
---

# Code review: web-state, round 1

## Reviewed

- `git diff main...86b957b` covers 11 files, +602 / -1 lines. The whitespace check passed.
- Node 24.24.0 in Ubuntu WSL. Vite build passed. The API has no build script.
- Vitest passed 50 tests with TZ=Europe/Bucharest. node:test passed 10. Zero failures. Both lint runs reported zero errors and warnings.
- Production changes total 32 lines in three web files. Pinia 4.1.1 is the only new runtime dependency and lockfile package. Existing versions and scripts are unchanged. The development log records four moderate vulnerabilities reported by npm during installation.
- All seven commits follow GIT-1 and use the matching branch and evidence directory (GIT-2). Scope v1 is confirmed and plan v1 was approved.

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `1287ca0` | 1. Register the dependency and plugin | R1, R7. One fresh Pinia precedes the router on a single mount. History and routes are unchanged (FE-1). |
| 2 | `6aa2c8b` | 2. Define state and its update contract | R2–R7. Instance-local refs, named JS export and synchronous actions conform to FE-1 and JS-1/JS-2. Moving store setup and cleanup here made T2–T6 independently runnable. |
| 3 | `543e32b` | 3. Keep the test environments independent | R1, R3, R4, R6–R8. The wrapper delegates to the real createApp because the ESM export cannot be spied on directly. Both boots check installed plugins before store lookup. |

T2–T6 check exact padded IDs, null clearing, inclusive years 1000–9999 and unchanged pairs for 20 invalid inputs. Creation and repeated reset read the local year across midnight. Two populated instances remain independent. Tests restore Date, dispose instances and clear active Pinia.

T1/T7/T8 compare a computed reader with fresh lookups through all three routes and retry, then verify defaults on simulated reload. Each boot cleans up the app, history listeners, Pinia, Vue mock and mount node. The outer test restores the URL, current history state and Fetch. The call log shows one relative health GET per boot and one manual retry. Existing T9/T10 passed (FE-2, TEST-1/TEST-2).

Validation applies to action calls. All reviewed consumers use actions. Ownership remains a server responsibility (SEC-1). No credentials, Firebase access, logging, persistence, new UI, extra requests or backend changes were introduced (SEC-2). API and stored-data rules are unaffected.

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| — | — | — | None | — | None |

## Previous findings

First round. No previous findings.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a matching debt row. No placeholders were introduced.
- Accepted as debt in this review: none.

## Decision

Approved. R1–R8 are covered. Continue with task-testing.
