---
task: firestore-access
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Isolated Firestore access for the API

## Summary

Add a lazy backend operation wrapper for the default Firestore emulator database.
Require the exact demo project and loopback endpoint before initializing Admin.
Prove connectivity and direct client denials separately from ordinary API tests.
Leave Express startup, the public health check and the web package unchanged.

## Context

- Confirmed scope v1, R1–R5. No previous plan or critique. Keep evidence on `firestore-access` (GIT-1/2).
- Architecture D4/D10 and SEC-1/2 require separate Admin and unprivileged checks. Admin bypasses rules. Expose no route or temporary identity.
- `api/src/server.js` starts only on direct execution or explicit `start()`. Reuse existing HTTP tests and `createApp` logging safeguards (D13). Neither module needs a storage import.
- The API has Express 5.3.0, ESM, automatic Node test discovery and ESLint for all JS. Root ignores already cover logs, local Firebase state and credentials.
- TD-web-foundation-1 and KI-web-foundation-1 concern web tooling. Leave those dependencies alone.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `api/package.json` | modify | Pin Admin and test-only client packages |
| 2 | `api/package-lock.json` | modify | Generate matching npm lock with optional Firestore support |
| 3 | `api/src/firestore.js` | create | Validate configuration, initialize Admin lazily and contain failures |
| 4 | `firebase.json` | create | Bind the Firestore emulator and select repository rules |
| 5 | `firestore.rules` | create | Deny all client access recursively |
| 6 | `api/test/firestore.test.js` | create | Offline import, configuration and isolation tests |
| 7 | `api/integration/firestore.js` | create | Explicit node:test Admin round trip and client matrix |
| 8 | `api/integration/unavailable.js` | create | Explicit node:test stopped-emulator probe and output checks |

## Steps

### Step 1. Prepare local tools in development

1. From the repository root in Ubuntu WSL run `nvm use` (24.24.0), `java -version` and `firebase --version`. Java and Firebase CLI were absent from PATH during planning.
2. Correct the scope's Java 21 assumption. [CLI 16 release notes](https://firebase.google.com/support/release-notes/cli) and the [Firestore emulator guide](https://firebase.google.com/docs/emulator-suite/connect_firestore) require JDK 25+ for CLI 16.0.1. Provision JDK 25 and CLI 16.0.1 locally before integration. Verify both versions. If unavailable, report the blocked checks and withhold acceptance.
3. Use a clean, signed-out shell without cloud credentials, project aliases, proxies or SDK debug logging. Allow the local emulator binary download during development. Never log in, select a live project, enable billing, deploy or import existing data.
4. Pin the packages below in the API manifest, regenerate with `npm --prefix api install --package-lock-only --include=optional`, then run `npm --prefix api ci --include=optional`. Verify `npm --prefix api ls firebase-admin @google-cloud/firestore firebase @firebase/rules-unit-testing` and inspect the lock diff for unrelated upgrades.

### Step 2. Configure a single local database

- Set root `firebase.json` keys `firestore.rules` to `firestore.rules`, `emulators.firestore.host` to `127.0.0.1`, `emulators.firestore.port` to numeric 8080, `emulators.ui.enabled` to false and `emulators.singleProjectMode` to true.
- Always pass the demo ID explicitly. Use only `(default)`. Require the checked-in rules file before launch and fail on missing rules, load warnings or compilation errors. Avoid implicit open databases.
- In `firestore.rules` use one recursive match with no other grants (SEC-2).

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Step 3. Implement the API boundary

- Use named ESM exports and explicit relative extensions (JS-1/2). Import process from `node:process`. Read the actual environment on every call, before SDK imports, cached access or callback execution. No defaults, trimming, URL parsing or caller-supplied settings.

```js
if (process.env.GCLOUD_PROJECT !== "demo-fiscaldesk" ||
    process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") {
  throw Object.assign(new Error("Configurarea Firestore este invalidă."), {
    code: "FIRESTORE_CONFIG"
  })
}
```

- After validation, dynamically import `firebase-admin/app` and `firebase-admin/firestore`. Recheck immediately after asynchronous imports before initialization. Use a module-private lazy initializer shared across concurrent calls. Clear a failed initialization promise for retry.
- Create a dedicated named app with explicit `{ projectId: "demo-fiscaldesk" }`. Retain its own reference, never adopt an ambient app. Use `getFirestore(app)` with the validated emulator variable. Pin `db.settings({ host: "127.0.0.1:8080", ssl: false })` once before first use. Never load a key, request a token or retry against a different target.
- Validate again before dispatch to a cached client. Keep configuration errors distinct. Await the operation inside the error boundary so asynchronous rejection and synchronous failure both map to a fresh safe error. No raw cause, SDK details, input interpolation or logging (SEC-2).

```js
try {
  return await operation(db)
} catch {
  throw unavailable()
}
```

- Apply the same unavailable mapping to SDK import and initialization failures. Keep the client internal to trusted API operations. Name the app `fiscaldesk-emulator`. In tests only, use Admin `getApps()` to find that name during teardown, terminate its Firestore client and call `deleteApp` after fixture cleanup, even on failure. Never reuse it after teardown.

## Interfaces and data

- `withFirestore(operation)` returns a promise for the callback result. The callback completes its work before returning and never returns a live client. No HTTP, schema, owner, domain query or web changes.
- Required environment pair above. Ignore alternative project sources including `GOOGLE_CLOUD_PROJECT` and `FIREBASE_CONFIG`. Never use ambient credentials to fill missing settings.
- Errors use `FIRESTORE_CONFIG` as above or `FIRESTORE_UNAVAILABLE` with “Serviciul de stocare nu este disponibil.” No new public response.
- Runtime `firebase-admin@14.7.0` retains optional `@google-cloud/firestore@^9.1.0`. API dev only `@firebase/rules-unit-testing@6.0.0` with peer `firebase@13.5.1`. Node 24.24.0 satisfies both toolchains. No CLI dependency in the application.

## Tests

Use node:test with strict assertions (TEST-1/2). Keep integration files outside `test/` without test suffixes so `node --test` discovers only ordinary tests. Never skip required integration cases.

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `api/test/firestore.test.js` | Import storage, app and server without settings. Trap outbound socket attempts and listener creation before import. Assert none and no output. | R5 | new |
| T2 | same | Vary each required value independently with the other valid. Test both missing, unset, empty, whitespace, padding, malformed IDs, wrong case/project, scheme, path, localhost, external host and wrong/missing port. Assert exact config rejection, zero callback and connection attempts. | R2 | new |
| T3 | same | Repeat invalid settings with synthetic alternative project variables, fake Firebase config and nonexistent credential path. Restore environment and mocks after each case. Test valid pair with a callback throwing or rejecting marker errors before I/O. Assert only the safe unavailable error. | R2, R3 | new |
| T4 | `api/integration/firestore.js` | Admin creates a UUID probe, reads exact synthetic data, deletes and verifies absence. Repeat cleanup in finally. After success invalidate each setting in turn and prove cached access rejects before dispatch. Restore settings. | R1, R2 | new |
| T5 | same | Run the full client matrix below and verify persisted state after every attempt. | R4 | new |
| T6 | `api/integration/unavailable.js` | With port closed and valid settings, perform a real Admin read. Require actual safe storage rejection and local connection attempt. | R3 | new |
| T7 | `api/test/app.test.js` | Exact public health JSON, routing, JSON limits, 400/404/413/500, method/status logs and late errors. | R5 | existing |
| T8 | `api/test/server.test.js` | PORT handling, listener startup and HTTP 200 health without Firebase settings. | R5 | existing |
| T9 | `web/test/` | Existing connection, navigation, proxy, startup and filter suite. | R5 | existing |

### Integration procedure

1. Check both settings before creating clients. Use `initializeTestEnvironment` with explicit demo project and Firestore host/port. Let the CLI load the repository rules without test overrides. Use `unauthenticatedContext()` and `authenticatedContext("owner-a")`. No privileged client tokens or rules-disabled contexts.
2. For each context and collection (`accounts`, `transactions`, `accounts/{uniqueId}/notes`), use getDoc, getDocs, setDoc on a missing ID, updateDoc and deleteDoc. Require exact `permission-denied` on all 30 attempts. A transport error fails the test.
3. Before each case use Admin to reset unique existing and absent targets. Include synthetic `userId: "owner-a"` on existing and proposed documents. Verify baseline, then re-read both targets through Admin after denial. Compare exact contents and absence. Clean up only owned fixtures including nested documents in finally, then release test contexts.
4. For T6 launch an isolated child from the test with a minimal environment, synthetic markers and a parent watchdog (180 seconds). Instrument socket connections before importing Admin, allowing only the literal loopback endpoint. Reject unexpected destinations and record attempted targets without printing them. Confirm entry into the read callback. Capture stdout/stderr and require only the expected safe code/message with no extra diagnostics, stack, payload, token or credential markers. Treat timeout, initialization failure or missing connection as test failure.

### Commands for development and testing

Run from the root with the verified prerequisites. Keep 8080 free for T6 and let the CLI own startup and shutdown for T4–T5.

```bash
nvm use
unset FIRESTORE_EMULATOR_HOST GCLOUD_PROJECT GOOGLE_CLOUD_PROJECT FIREBASE_CONFIG GOOGLE_APPLICATION_CREDENTIALS
npm --prefix api test
TZ=Europe/Bucharest npm --prefix web test
npm --prefix api run lint
npm --prefix web run lint
npm --prefix web run build
GCLOUD_PROJECT=demo-fiscaldesk FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node --test api/integration/unavailable.js
firebase emulators:exec --only firestore --project demo-fiscaldesk --config firebase.json 'GCLOUD_PROJECT=demo-fiscaldesk node --test api/integration/firestore.js'
```

- Require exit zero, no skipped acceptance tests, zero lint warnings/errors and a successful Vite build. No API build exists.
- Name each permission subtest by context, path and operation. For manual evidence inspect named subtest results for both identities and every operation, confirm rules loading and Admin read-back, and record counts and cleanup. Independently check an anonymous GET with `curl -i 'http://127.0.0.1:8080/v1/projects/demo-fiscaldesk/databases/(default)/documents/accounts/manual-probe'` while the emulator is running. Expect HTTP 403 PERMISSION_DENIED. Use `firebase emulators:start --only firestore --project demo-fiscaldesk --config firebase.json` for a separate manual session if needed. Stop with Ctrl+C.

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | All five requirements are covered without stubs | N/A |

Scoped reads (06), fixtures (08), authentication (09) and deployment (20) remain separate roadmap work. No bypass, CRUD, seed script or paid service.

## Size

- About 100 changed production lines across four files (module 70, manifest 6, configuration 16, rules 8). One runtime dependency. Tests, generated lockfile and documentation excluded.
- Fits 300 lines, 10 files and one runtime dependency. Check additions plus deletions against main before review.

## Risks

- Ambient configuration or a warm client could bypass validation. Validate before every operation and exercise negative cases after a successful connection.
- An open emulator or privileged test client could conceal rules defects. Verify the CLI-loaded rules with both client contexts and independent Admin state checks.
- SDK retries may prolong the stopped test. Bound the child lifetime and require a real rejection. Never count an unavailable tool or a killed process as a pass.
