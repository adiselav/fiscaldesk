---
task: firestore-access
artifact: pr
branch: firestore-access
base: main
updated_commit: none
pr: https://github.com/adiselav/fiscaldesk/pull/5
---

# feat(firestore-access): isolate Firebase Admin access to the Firestore emulator

## Summary

The API can write, read and remove synthetic documents in the default Firestore emulator database through Firebase Admin.
Direct clients cannot read or write documents at any depth. Express still starts without Firebase configuration.
Verification covers only local emulation. Real Cloud Firestore integration remains outstanding.

## Changes

- `api/package.json` and its lockfile add Firebase Admin 14.7.0 with optional Firestore 9.4.1. Firebase 13.5.1 and rules-unit-testing 6.0.0 are development dependencies.
- `api/src/firestore.js` exposes lazy `withFirestore(operation)` access only for `demo-fiscaldesk` at `127.0.0.1:8080`. It validates before initialization and dispatch, shares initialization across calls and returns fixed Romanian errors without leaking SDK details. Missing settings fail closed. No cloud fallback, new routes, authentication or web changes.
- `firebase.json` binds a single project to loopback with the UI disabled. `firestore.rules` uses a recursive v2 match to deny every direct read and write. Admin bypasses these rules.
- `api/test/firestore.test.js` and `api/integration/` cover the following safeguards.
  - **C1** rejects nonempty gRPC, HTTPS and HTTP proxy variables in both cases before first and cached use, even with bypass lists. Keep the environment stable during operations.
  - **C2** proves exactly one callback entry for each synchronous throw and asynchronous rejection before checking the sanitized error.
  - **C3** requires a real refused local read and natural SDK rejection. The locked retry analysis gives a 4,633 s watchdog including margin. Termination fails the test.
  - **C4** removes `FIREBASE_EMULATOR_HUB` only in the integration child to prevent Hub discovery. The CLI controls shutdown and the child retains the explicit Firestore endpoint.
  - **F1** fixed in `26e9c3a`. The module rejects a pre-existing `fiscaldesk-emulator` app even with identical options, before client access, callback or connection. The regression test failed before the fix and now verifies foreign resources remain untouched and retry reuses a new owned client after cleanup.

## How to test

Use Ubuntu WSL with NVM, JDK 25, Firebase CLI 16.0.1 and Firestore emulator 1.23.0. Start at the repository root in a signed-out shell without cloud credentials or SDK debug logging. Leave port 8080 closed for the first integration test.

```bash
nvm use
unset grpc_proxy https_proxy http_proxy GRPC_PROXY HTTPS_PROXY HTTP_PROXY
unset FIRESTORE_EMULATOR_HOST GCLOUD_PROJECT GOOGLE_CLOUD_PROJECT FIREBASE_CONFIG GOOGLE_APPLICATION_CREDENTIALS
npm --prefix api ci --include=optional
npm --prefix web ci
npm --prefix api test
TZ=Europe/Bucharest npm --prefix web test
npm --prefix api run lint
npm --prefix web run lint
npm --prefix web run build
GCLOUD_PROJECT=demo-fiscaldesk FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node --test api/integration/unavailable.js
test -f firestore.rules && firebase emulators:exec --only firestore --project demo-fiscaldesk --config firebase.json 'GCLOUD_PROJECT=demo-fiscaldesk node --test api/integration/firestore.js'
```

Check for clean rules loading and Admin create, read, delete and confirmed absence. Inspect all 30 exact permission denials for get, list, create, update and delete across accounts, transactions and nested notes for anonymous and simulated owner clients. Admin verified unchanged data after every denial and fixtures were removed.

For an independent check, run `firebase emulators:start --only firestore --project demo-fiscaldesk --config firebase.json`. In another terminal run `curl --noproxy '*' -i 'http://127.0.0.1:8080/v1/projects/demo-fiscaldesk/databases/(default)/documents/accounts/manual-probe'`. Expect HTTP 403 PERMISSION_DENIED. Stop the emulator.

Start `npm --prefix api run dev` and `npm --prefix web run dev` separately without Firebase settings. Verify HTTP 200 and status ok at direct /health and proxied /api/health. Check keyboard navigation, browser history, unknown-path recovery and manual retry after an API restart.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 2 | approved for plan v2 |
| Code review | `review.md`, round 2 | approved at `5c23671` |
| Tests | `test-report.md`, round 1 | pass at `3f424a5` |

All five requirements passed. API 14/14, web 50/50, stopped emulator 1/1 in 42.31 s and running emulator 33/33 including parent tests. No failures, cancellations or skips. Both linters reported zero errors and warnings. Vite build passed. No API build script exists.

The diff against main changes 88 production lines across four files and adds one runtime dependency. Earlier critique and review findings remain in history at `fe52b94` and `2eb0538`.

## Tech debt

- None. No placeholders or new known issues.

## Follow-ups

- **api-read (06)** adds scoped reads. **seed-demo (08)** supplies isolated fixtures. **api-identity (09)** verifies ownership.
- **Cloud integration (unassigned)** needs a separate backend decision after 09 and before core assessment after 15. Live access requires explicit selection, TLS, least-privilege credentials, deployed restrictive rules, indexes and two-user verification. No live project was configured or tested. Billing requires prior approval.
- **deployment (20)** covers configuration and verification. It does not own the source change for live access.
