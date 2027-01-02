---
task: firestore-access
artifact: review
round: 1
plan_version: 2
reviewed_commit: f5a4422
verdict: changes-requested
---

# Code review: firestore-access, round 1

## Reviewed

- `git diff main...f5a4422` covered 14 files, +3578 / -69 lines. Diff whitespace check passed. Clean task branch, confirmed scope v1, approved critique round 2 and completed development log. History follows GIT-1/2.
- Ubuntu WSL with Node 24.24.0. Web build passed. No API build script. API 13 and web 50 passed, zero failed or skipped. Both lint scripts passed with zero warnings. Web tests used Europe/Bucharest.
- Reviewed integration assertions and development evidence (33/33 running, independent anonymous HTTP 403, 1/1 stopped). Did not repeat emulator runs. Ran an independent offline instance identity check for F1.
- Cumulative production changes total 83 lines across four files, one new runtime dependency (limits 300/10/1). No web, HTTP, identity bypass, real credential, live project, billing, deployment or unrelated changes found.

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `839a0a7` | 1. Prepare local tools | Admin 14.7.0 retains optional Firestore. Rules testing 6.0.0 and Firebase 13.5.1 are dev only. All previous package paths and versions retained, only dev flags changed on existing dependencies. New registry packages have integrity hashes. JDK 25 matches plan v2. |
| 2 | `94b7486` | 2. Configure a single local database | Loopback 8080, UI disabled, single-project mode, repository rules. One recursive v2 denial covers all depths without competing grants. |
| 3 | `d74cbb0` | 3. Implement the API boundary | R1 isolation gap in F1. Other checks below. Extra test-only support.js centralizes serial socket traps, environment restoration, output checks and teardown across three entry points. |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | major | `api/src/firestore.js:33-35` | The first call can adopt and configure another module's Admin app and default client. This violates the explicit private ownership requirement. | Plan v2 step 3, R1, TEST-2 | Before first creation reject an existing reserved name with the safe unavailable error. Keep the module's own reference for retries. Add an offline same-options collision test proving zero dispatch, connections and output, preserving the original app and client, then successful initialization after its owner removes it. |

In a fresh process with only the required environment pair, I registered
`fiscaldesk-emulator` with the same project ID and obtained its unused default
client. `withFirestore(client => client === db)` returned true. No read or
write was needed. Admin 14.7.0 compares options and returns the matching app
(`lib/app/lifecycle.js`, [Admin API](https://firebase.google.com/docs/reference/admin/node/firebase-admin.app#initializeapp)).
Firestore caches the database per app. The wrapper therefore applies settings to
a shared instance. This demonstrates unintended sharing, with no evidence of
cloud traffic. The collision fixture must own its cleanup since the shared
test helper currently deletes by name.

### Requirement and regression checks

- R1/T4 uses a unique create, exact read, delete, absence and finally cleanup. Lazy imports, shared initialization promise, reset on failure, explicit project, emulator host and disabled TLS otherwise match the plan.
- R2/C1 validates before cached access, after imports and before dispatch. grpc-js 1.14.7 checks grpc_proxy, https_proxy and http_proxy in order. All three and uppercase variants are rejected regardless of bypass lists. T2–T4 exercise invalid and ambient settings, each proxy cold and warm, zero dispatch and independently trapped sockets, then recovery. The environment must remain stable during operations.
- R3/C2 proves one entry separately for throw and rejection. Errors have fixed codes, Romanian messages and no raw cause. T6 requires actual refusal during get, unchanged rethrow, one entry, no successful or blocked connection, exact stdout, empty stderr, boolean IPC evidence and normal exit.
- R4/T5 checks both anonymous and simulated owner contexts across accounts, transactions and nested notes. Each get, list, create on missing, update and delete on existing requires exactly permission-denied (30 cases). Admin verifies original contents and missing target before and after each attempt. Cleanup runs in finally. C4 removes only CLI Hub discovery in the isolated test process, preserving the explicit endpoint and CLI-loaded rules.
- R5/T1 and T7–T9 preserve silent imports, independent startup, health, routing, JSON limits, safe logs and web behavior. No protected route added. JS-1/2, SEC-1/2 and TEST-1 reviewed.

### T6 watchdog (C3)

Firestore 9.4.1 routes get through getAll and DocumentReader to BatchGetDocuments.
No progress means no reader restart. requestStream allows five outer attempts.
Firestore API 0.7.1 sets a 300 s method deadline. The generated client leaves
GAX streaming retries off. google-gax 6.18.1 applies a fresh deadline per RPC
and delegates retries to retry-request 9.2.0. Its own 600 s scheduling limit
is distinct from the generated retry configuration. It allows two no-response
retries with delays of 2 and 4 s plus less than 1 s jitter each.

With prompt loopback refusal, five rounds spend under 40 s in inner delays
plus at most 12.1875 s in outer backoff, excluding RPC and process overhead.
This fits the recorded 40.78 and 43.96 s. The 4633 s watchdog is defensible
under plan v2 as a conservative failure cutoff, ceil(5 × (600 + 300) +
12.1875 + 120). It is neither an expected duration nor a guarantee that every
stall settles. In particular retry-request/index.js:208-210 can stop scheduling
without emitting the final error when time is exhausted. A hung probe must fail.

Shortening the watchdog alone cannot accelerate normal retries. Keep T6 as
the explicit real refusal check. T3 already provides fast deterministic error
mapping. A shorter deterministic integration budget would require revisiting
the plan and controlling SDK deadlines and retries while retaining real refusal.
Do not count cancellation or synthetic rejection as success.

## Previous findings

First review round. No previous review findings.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`. Yes, no placeholders.
- Accepted as debt in this review: none.

## Decision

Changes requested for F1. Return to development and repeat review before testing.

Next: task-development
