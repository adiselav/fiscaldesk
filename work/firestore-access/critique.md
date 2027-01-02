---
task: firestore-access
artifact: critique
round: 1
plan_version: 1
verdict: changes-requested
---

# Plan critique: firestore-access, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | fail | R1 T4 exercises unique create/read/delete and absence. R2 T2–T4 reject incorrect settings even after caching, but transport isolation needs C1. R3 T3/T6 need C2–C3. R4 T5 and R5 T1/T7–T9 pass design review. |
| One logical increment; existing behavior keeps working | pass | Backend only. Verified independent `start()`, direct execution guard, `createApp()`, health JSON, body limits, routing, logging and existing API and web tests. No new HTTP surface. |
| Within the increment budget (files, lines, dependencies) | pass | Independent estimate including corrections is 70–95 module lines, 4–8 manifest changes, 12–20 configuration lines and 8 rules lines. Total 94–131 additions plus deletions in four production files, one runtime dependency. Only scope and plan differ from main. |
| Testable: essential tests mapped to requirements, commands given | fail | TEST-1/2. Scripts exist, integration paths avoid ordinary discovery. C1–C3 affect whether tests demonstrate the intended failures. |
| Concise: under about 200 lines, snippets only for critical parts | pass | 158 lines. |
| Follows `docs/standards/` (rule IDs) | fail | JS-1/2, GIT-1/2 and TEST-1 fit. Close SEC-2 and TEST-2 gaps below. No protected route or identity bypass under SEC-1. API, domain and UI rules are outside this increment. |
| Consistent with `docs/ARCHITECTURE.md` | pass | D4, D10 and D13 fit isolated access. The future cloud transition needs explicit planning before deployment. |
| No over-engineering | pass | One lazy boundary. Separate client identities and the child process serve distinct security checks. |
| Placeholders recorded, with what removes them | pass | None. No credentials, billing, fixtures for real users or temporary authorization. |
| Snippets correct and secure | pass | Exact comparison, awaited callback and fixed Romanian errors are sound locally. Recursive v2 deny with no competing grants covers nested documents. |
| Risks identified | fail | A clean development shell masks proxy routing. The watchdog budget lacks SDK evidence. |

## Required changes

| ID | Plan section | Problem | Required change |
| --- | --- | --- | --- |
| C1 | Steps 1/3, T2–T4, T6 | R1/R2, SEC-2. A literal host and disabled TLS do not guarantee a direct connection. [gRPC proxy selection](https://unpkg.com/@grpc/grpc-js@1.14.7/build/src/http_proxy.js) can route loopback through an ambient proxy. A stripped child environment hides this. | Prevent proxy routing in the emulator boundary, for example reject effective proxy settings before dispatch, including on warm calls. Cover `grpc_proxy`, `https_proxy` and `http_proxy` with synthetic values and trapped sockets. Prove no external connection or leakage without contacting a proxy. |
| C2 | T3 | R3, TEST-2. Initialization and callback errors share the same public error. Both marker cases could pass without invoking either callback. | Assert each callback was entered exactly once before accepting its sanitized failure, for both synchronous throw and asynchronous rejection. |
| C3 | T6, Risks | R3, TEST-2. The 180 s kill can precede a legitimate SDK rejection. The [Firestore API client configuration](https://unpkg.com/@google-cloud/firestore-api@0.7.0/build/src/v1/firestore_client_config.json) lists 300 s for BatchGetDocuments and 600 s total retry budget. These are configuration values, not measured elapsed times. | Specify the read and justify an outer watchdog longer than its effective retry/deadline window for the resolved SDK, or choose a supported bounded operation. Keep the actual local attempt, sanitized SDK failure and output checks mandatory. Killing the child or timing out a wrapper cannot prove rejection. |

## Suggestions

- Keep JDK 25. [CLI 16.0.0](https://firebase.google.com/support/release-notes/cli) dropped Java below 25 and introduced Firestore emulator 1.23.0. CLI 16.0.1 retains that minimum. The [emulator guide](https://firebase.google.com/docs/emulator-suite/connect_firestore) confirms it and the protocol-free host. Java 21 is a stale scope assumption, not an acceptance criterion. WSL selected Node 24.24.0. Java and Firebase CLI were absent from PATH.
- Registry checks confirm [Admin 14.7.0](https://registry.npmjs.org/firebase-admin/14.7.0) needs Node >=22 and optional Firestore ^9.1.0, [CLI 16.0.1](https://registry.npmjs.org/firebase-tools/16.0.1) accepts Node 24 and [rules testing 6.0.0](https://registry.npmjs.org/@firebase%2frules-unit-testing/6.0.0) needs Node >=24.12 and Firebase ^13, satisfied by 13.5.1. Verify resolved transitives in development. No installation or runtime checks here.
- Retain all 30 denials, exact status, Admin baseline and post-state checks, cleanup and manual 403. [Server libraries bypass rules](https://firebase.google.com/docs/firestore/security/test-rules-emulator). Only the two unprivileged contexts prove [recursive denial](https://firebase.google.com/docs/firestore/security/rules-structure). Keep the demo project, default database and explicit CLI rules binding.

### Cloud readiness and university evidence

- [Roadmap](../../docs/ROADMAP.md) 05 explicitly calls for isolated storage. The [assignment](https://mihai-gheorghe.gitbook.io/tic/evaluation/individual-assignment) names the connection module and rules at stage 3. It requires Cloud Firestore through Admin for the application, with deployment a bonus. The [course setup](https://mihai-gheorghe.gitbook.io/tic/firebase/setting-up-firebase) uses a real Console project. No explicit provisioning deadline or emulator-only final exemption is stated. Local evidence fits 05 but cannot certify live integration.
- Create or select a real project before the first live service, including live Auth if chosen at 09–10. Emulated Auth alone needs no live project. Before the first live Firestore operation create the default database in production mode, apply deny rules, configure required indexes and provide least-privilege backend IAM and [Application Default Credentials](https://firebase.google.com/docs/admin/setup). A downloaded key is optional. Keep secrets outside Git and Vite. Production runtime identity must be available before production access. Obtain approval before any billing.
- The Admin interface can serve both environments, but the exact demo check and plaintext endpoint deliberately prevent cloud use. Removing the host fails closed. Task 20 allows configuration only. No earlier row explicitly owns the source change. Agree with the student on a backend increment after owner verification is in place (09) and before core assessment after 15 to prove real two-user access independently of optional deployment. Require explicit live selection, TLS, no emulator variables or synthetic identity, and no fallback. Keep 08 test-only. This is a recommended checkpoint, not a university deadline or an approved roadmap amendment.

## Decision

Changes requested. Return plan v1 to task-planning for C1–C3. Keep task 05 emulator-only. No scope or roadmap change is authorized by this critique.
