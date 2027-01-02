---
task: firestore-access
artifact: critique
round: 2
plan_version: 2
verdict: approved
---

# Plan critique: firestore-access, round 2

Reviewed confirmed scope v1 and plan v2 at `13147f9` against the API, tests and standards. Compared with plan v1 at `3d57a3d`. The complete round 1 findings and university evidence remain available via `git show fe52b94:work/firestore-access/critique.md`.

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1 T4 unique Admin create, read, delete and absence. R2 T2–T4 reject unsafe settings before dispatch. R3 T3/T6 distinguish callback failures from real storage refusal. R4 T5 covers both identities. R5 T1/T7–T9 preserve startup and HTTP behavior. |
| One logical increment; existing behavior keeps working | pass | Backend only. Verified `start()`, direct execution guard, `createApp()`, health JSON, Express 5.3.0 lock, error handling, logging and existing test inventory. No HTTP or web edits. |
| Within the increment budget (files, lines, dependencies) | pass | Only workflow documents differ from main. Independent estimate of additions plus deletions is 80–110 module, 5–9 manifest, 12–20 configuration and 8 rules lines. Total 105–147 in 4 production files and one runtime dependency against 300/10/1. Tests, documents and generated lock excluded. |
| Testable: essential tests mapped to requirements, commands given | pass | TEST-1/2. Verified test, lint and web build scripts. Integration filenames avoid ordinary Node discovery. No API build. Separate stopped and running procedures require real outcomes. |
| Concise: under about 200 lines, snippets only for critical parts | pass | 181 lines. Critical guards, rules and failure handling only. |
| Follows `docs/standards/` (rule IDs) | pass | JS-1/2 ESM and stable errors with Romanian messages. SEC-1/2 no protected route, identity shortcut, client Admin or sensitive output. TEST-1/2 and GIT-1/2 respected. No CRUD, domain or UI changes. |
| Consistent with `docs/ARCHITECTURE.md` | pass | D4/D10 isolate Admin from direct clients. D13 logging stays intact. Future live access remains separate. |
| No over-engineering | pass | One lazy boundary. The child isolates actual SDK output and the two client contexts test distinct authorization states. |
| Placeholders recorded, with what removes them | pass | None. No stubs or temporary authorization. |
| Snippets correct and secure | pass | Exact demo ID and endpoint, repeated guards, internal named app, awaited operation and fresh errors. Recursive v2 denial with no competing grants. |
| Risks identified | pass | Proxy routing, cached use, misleading test successes, retry duration, rules loading and future cloud configuration are addressed explicitly. |

## Required changes

| ID | Plan section | Problem | Required change |
| --- | --- | --- | --- |
| — | — | None | None |

### Round 1 findings

- **C1 resolved (SEC-2).** [grpc-js 1.14.7](https://unpkg.com/@grpc/grpc-js@1.14.7/build/src/http_proxy.js) checks `grpc_proxy`, `https_proxy`, then `http_proxy`. Step 3 rejects all three and uppercase variants even with bypass lists. Validation precedes imports and cached access, repeats after imports and before dispatch, and assumes a stable environment during operations. T3a/T4 inject one marked value at a time cold and warm, require zero callbacks, sockets and disclosure, then verify recovery. The independent trap catches swallowed violations.
- **C2 resolved (TEST-2).** Each T3 marker case separately proves exactly one callback entry before accepting the exact safe failure. Initialization errors cannot satisfy either case. Synchronous throw and asynchronous rejection both require no cause, logs or sockets.
- **C3 resolved (TEST-2).** T6 requires one callback, real local refusal, SDK rejection inside the read, unchanged rethrow, sanitized output, boolean IPC evidence and normal exit. The plan requires tracing locked versions and increasing the watchdog before running for repeated windows and delays. An unjustified bound blocks T6. Neither timeout nor termination counts as success.

### Independent retry check

The API lock does not yet include Admin. For a compatible published example, [Firestore 9.4.1](https://unpkg.com/@google-cloud/firestore@9.4.1/build/src/index.js) wraps stream startup in up to five attempts. [DocumentReader](https://unpkg.com/@google-cloud/firestore@9.4.1/build/src/document-reader.js) requires progress for further reads, impossible on a closed port. [BatchGetDocuments configuration](https://unpkg.com/@google-cloud/firestore-api@0.7.0/build/src/v1/firestore_client_config.json) lists 300 s method timeout and 600 s total retry settings.

The [generated client](https://unpkg.com/@google-cloud/firestore-api@0.7.0/build/src/v1/firestore_client.js) makes GAX streaming retries opt-in. The default [GAX 6.18.1 stream](https://unpkg.com/google-gax@6.18.1/build/src/streamingCalls/streaming.js) delegates to [retry-request 9.2.0](https://unpkg.com/retry-request@9.2.0/index.js), which defaults to two no-response retries and limits scheduling by elapsed time. The plan's 1,020 s example covers one window only. For five such windows, allow 5 × (600 + 300) s plus [outer backoff and jitter](https://unpkg.com/@google-cloud/firestore@9.4.1/build/src/backoff.js) and 120 s margin. Confirm the actual path and limits from the generated lock before T6. These are conservative planning figures, not measured durations.

## Suggestions

- Keep JDK 25 for [CLI 16.0.1](https://firebase.google.com/support/release-notes/cli). The [emulator guide](https://firebase.google.com/docs/emulator-suite/connect_firestore) requires JDK 25 or higher and supports the protocol-free host and demo project. Java 21 was a tooling assumption. WSL selected Node 24.24.0. Java and Firebase CLI were absent from PATH.
- Registry metadata confirms [Admin 14.7.0](https://registry.npmjs.org/firebase-admin/14.7.0) requires Node >=22 and optional Firestore ^9.1.0, [CLI 16.0.1](https://registry.npmjs.org/firebase-tools/16.0.1) accepts Node 24 and [rules testing 6.0.0](https://registry.npmjs.org/@firebase%2frules-unit-testing/6.0.0) requires Node >=24.12 and Firebase ^13, satisfied by [13.5.1](https://registry.npmjs.org/firebase/13.5.1). Keep both client packages development-only.
- Preserve the CLI-loaded deny rules on the default database. [Admin bypasses rules](https://firebase.google.com/docs/firestore/security/test-rules-emulator). Require all 30 exact permission denials across anonymous and simulated owner contexts, account, transaction and nested paths, and five operations. Retain Admin baseline, unchanged state after each attempt, cleanup and independent anonymous HTTP 403.

### Cloud readiness and university evidence

Round 1 distinguished local stage 3 evidence from live Cloud Firestore integration. The [assignment](https://mihai-gheorghe.gitbook.io/tic/evaluation/individual-assignment) and [course setup](https://mihai-gheorghe.gitbook.io/tic/firebase/setting-up-firebase) remain referenced there. Task 05 proves emulator behavior only. Removing emulator settings fails closed. Task 20 allows configuration only and no earlier item explicitly owns the source change.

Discuss a separate backend increment with the student after ownership verification (09) and before core assessment after 15. This remains a recommendation without a roadmap change or university deadline. Before first live service select a real project. Before live Firestore use, provision the default database in production mode, restrictive rules, indexes and least-privilege backend credentials. Require explicit live selection, TLS, no emulator variables, synthetic identity or fallback, and two-user verification. Keep 08 test-only, secrets outside Git and Vite, and obtain approval before billing.

## Decision

Approved for development. C1–C3 are resolved in plan v2 with no regression identified. No installation, implementation or runtime acceptance checks were performed in this phase.

Next: task-development
