---
task: firestore-access
artifact: review
round: 2
plan_version: 2
reviewed_commit: 5c23671
verdict: approved
---

# Code review: firestore-access, round 2

## Reviewed

- `git diff main...5c23671` covered 15 files, +3725 / -69 lines. Whitespace check passed. Clean task branch, confirmed scope v1, approved plan v2 and completed round 2 development log. History follows GIT-1/2.
- Ubuntu WSL, Node 24.24.0. Web build passed. No API build script. API 14/14 and web 50/50 passed with zero failures or skips. Web tests used Europe/Bucharest. Both lint scripts passed with zero warnings.
- Reviewed the integration code and post-fix development results for T4–T5 (33/33) and T6 (1/1 in 41.26 s). Retained the earlier independent anonymous HTTP 403 evidence. No emulator rerun in review.
- Cumulative production changes total 88 lines across four files (manifest 7, module 60, configuration 13, rules 8) and one new runtime dependency, within 300/10/1. No web, HTTP, identity, live project or deployment changes.

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `839a0a7` | 1. Prepare local tools | JDK 25 and CLI 16.0.1 match v2. Admin 14.7.0 retains Firestore 9.4.1. Client and rules packages are development-only. Existing locked versions preserved. |
| 2 | `94b7486` | 2. Configure a single local database | Loopback port 8080, UI disabled, single-project mode and recursive v2 denial with no competing grants. |
| 3 | `d74cbb0` | 3. Implement the API boundary | F1 resolved in increment 4. Shared test support avoids duplicate traps, restoration and teardown. The test-only Hub adjustment preserves endpoint isolation. |
| 4 | `26e9c3a` | F1 | Reject reserved-name collisions before client access. Regression test covers ownership, retry and reuse. |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| — | — | — | No new findings | — | None |

## Previous findings

**F1 fixed** (major, R1, plan v2 step 3, TEST-2). Full round 1 evidence, including the original reproduction and retry analysis, remains available through `git show 2eb0538:work/firestore-access/review.md`.

- `api/src/firestore.js:34-40` checks the registry synchronously before creation when the module has no app. Any matching name fails with the safe unavailable error before Firestore access. A collision leaves no app reference. Failed initialization clears the shared promise. A privately created app survives client setup failure for retry, and concurrent callers share initialization.
- `api/test/firestore.test.js:73-106` isolates the module cache while sharing the Admin registry. Identical options exercise the original collision. The passing test requires zero dispatch, connections and output, checks both foreign identities and verifies the client still accepts settings. The fixture releases its own resources by reference. Subsequent calls initialize a distinct client and reuse it by identity.

### Regression checks

- R1/T4 and R2/C1 preserve the unique Admin round trip, cleanup, exact demo settings and all six proxy guards before cold or cached use. Validation repeats after imports and before dispatch. Warm tests verify recovery. The environment must remain stable during operations.
- R3/C2 proves separate callback entry for synchronous and asynchronous failures. C3 retains the locked retry path and 4633 s failure cutoff. T6 requires actual local refusal during the read, SDK rejection, safe output, no other connection and normal exit. Timeout cannot pass.
- R4/C4 keeps Hub discovery disabled only in the integration child. T5 uses CLI-loaded rules for 30 exact denials across both identities, three paths and five operations. Admin checks both targets before and after each attempt.
- R5/T1 and T7–T9 preserve silent imports, independent startup, health, routing, JSON errors, safe logging and web behavior. No protected route or bypass added. JS-1/2, SEC-1/2 and TEST-1/2 reviewed.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`. Yes, no placeholders.
- No findings accepted as debt.

## Decision

Approved. Continue with task-testing.

Next: task-testing
