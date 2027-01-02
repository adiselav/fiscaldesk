---
task: firestore-access
artifact: plan
version: 2
scope_version: 1
answers_critique_round: 1
---

# Plan: Isolated Firestore access for the API

## Summary

Add a lazy backend operation wrapper for the default Firestore emulator database.
Require the exact demo project and loopback endpoint before initializing Admin.
Prove connectivity and direct client denials separately from ordinary API tests.
Leave Express startup, the public health check and the web package unchanged.

## Context

- Confirmed scope v1, R1–R5. Revision of v1 (3d57a3d) following round 1 (fe52b94). Keep evidence on `firestore-access` (GIT-1/2).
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
2. Scope v1 lists Java 21 as a tooling assumption. It cannot run the selected emulator. [CLI 16 release notes](https://firebase.google.com/support/release-notes/cli) and the [Firestore emulator guide](https://firebase.google.com/docs/emulator-suite/connect_firestore) require JDK 25+ for CLI 16.0.1. Use JDK 25 with the confirmed CLI 16.0.1 in development. This prerequisite clarification preserves R1–R5 and the chosen stack. No renewed scope approval is needed. Leave scope v1 intact. Return to scoping for confirmation if the agreed requirements or approach must change. Verify both versions. If unavailable, report the blocked checks and withhold acceptance.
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
const proxies = ["grpc_proxy", "https_proxy", "http_proxy"]
const hasProxy = proxies.some(key => process.env[key] || process.env[key.toUpperCase()])
if (hasProxy || process.env.GCLOUD_PROJECT !== "demo-fiscaldesk" ||
    process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") {
  throw Object.assign(new Error("Configurarea Firestore este invalidă."), {
    code: "FIRESTORE_CONFIG"
  })
}
```

- Compute both values inside the guard on every invocation. Reject any nonempty proxy value even with no_proxy set. [grpc-js](https://github.com/grpc/grpc-node/blob/master/packages/grpc-js/src/http_proxy.ts) can tunnel a literal loopback target. Supply no proxy options. Never rewrite the process environment in production. Keep it stable during operations and retries.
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

- Map SDK import and initialization failures to unavailable. Keep all guard checks outside SDK catches so a changed environment still yields FIRESTORE_CONFIG. Keep the client internal to trusted API operations. Name the app `fiscaldesk-emulator`. In tests only, use Admin `getApps()` to find that name during teardown, terminate its Firestore client and call `deleteApp` after fixture cleanup, even on failure. Never reuse it after teardown.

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
| T3 | same | Repeat invalid settings with synthetic alternative project variables, fake Firebase config and nonexistent credential path. Restore environment and mocks after each case. Test valid pair with a callback throwing or rejecting marker errors before I/O. For each case separately increment an entry counter before throwing or rejecting. In the rejection predicate first assert exactly one entry, then check exact unavailable code and message, no cause, marker leakage or logs. Require zero sockets. Initialization failure must fail both cases. | R2, R3 | new |
| T3a | same and T4 | With a valid pair, inject each proxy key separately before T3 initializes Admin and after the successful Admin round trip. Run the isolation assertions below. | R1, R2 | new |
| T4 | `api/integration/firestore.js` | Admin creates a UUID probe, reads exact synthetic data, deletes and verifies absence. Repeat cleanup in finally. After success invalidate each setting in turn and prove cached access rejects before dispatch. Restore settings. | R1, R2 | new |
| T5 | same | Run the full client matrix below and verify persisted state after every attempt. | R4 | new |
| T6 | `api/integration/unavailable.js` | With port closed and valid settings, perform a real Admin read. Require actual safe storage rejection and local connection attempt. | R3 | new |
| T7 | `api/test/app.test.js` | Exact public health JSON, routing, JSON limits, 400/404/413/500, method/status logs and late errors. | R5 | existing |
| T8 | `api/test/server.test.js` | PORT handling, listener startup and HTTP 200 health without Firebase settings. | R5 | existing |
| T9 | `web/test/` | Existing connection, navigation, proxy, startup and filter suite. | R5 | existing |

### Transport isolation (T1–T4, T6)

- Run serially. Before imports intercept net.Socket.prototype.connect including normalized arguments. Count and block all attempts offline. During integration allow only explicit IPv4 loopback port 8080 for real operations. Block unknown destinations before DNS or connect. Fail independently on violations even when the SDK catches the trap.
- T3a uses synthetic proxy URLs with credential markers and a reserved invalid host for all three names and uppercase variants. Clear other proxies and bypass lists first. Require FIRESTORE_CONFIG with fixed text, no cause, zero callback entries, zero new sockets and no output or marker disclosure. Trap even loopback during negative cases. Restore mocks and environment in finally. Recheck a valid read after restoration in T4 only.
- Keep proxy injections in the tested process. A clean shell or stripped T6 child alone cannot prove rejection. Check resolved grpc-js proxy inputs in development.

### Integration procedure

1. Check both settings before creating clients. Use `initializeTestEnvironment` with explicit demo project and Firestore host/port. Let the CLI load the repository rules without test overrides. Use `unauthenticatedContext()` and `authenticatedContext("owner-a")`. No privileged client tokens or rules-disabled contexts.
2. For each context and collection (`accounts`, `transactions`, `accounts/{uniqueId}/notes`), use getDoc, getDocs, setDoc on a missing ID, updateDoc and deleteDoc. Require exact `permission-denied` on all 30 attempts. A transport error fails the test.
3. Before each case use Admin to reset unique existing and absent targets. Include synthetic `userId: "owner-a"` on existing and proposed documents. Verify baseline, then re-read both targets through Admin after denial. Compare exact contents and absence. Clean up only owned fixtures including nested documents in finally, then release test contexts.
4. T6 runs a plain Node child with minimal environment, the valid pair and synthetic markers. With the emulator stopped, trap sockets before SDK import and delegate real local connects. Inside withFirestore await one db.doc("probes/" + randomUUID()).get() (BatchGetDocuments). Record callback entry and catch the actual SDK read rejection inside the callback, then rethrow unchanged for sanitization.
5. Require one entry, at least one real local connection refusal during the read, no successful or foreign connection, SDK rejection observed and exact outer unavailable error without cause. Pass only boolean evidence via IPC. Require normal exit zero, empty stderr and stdout containing only the expected safe code/message. Fail on extra diagnostics, stack, token, credential or payload markers. Never echo captured secrets.
6. Before T6 inspect lock-resolved Firestore, firestore-api, google-gax and grpc-js versions and trace get through stream retries, backoff, deadlines and any outer retries. Record versions and the effective upper bound in the development log. The [round 1 config](https://unpkg.com/@google-cloud/firestore-api@0.7.0/build/src/v1/firestore_client_config.json) gives 300 s per RPC and 600 s total retry budget. Neither is measured elapsed time.
7. For one such window allow 600 s plus a possible final 300 s RPC and 120 s startup/cleanup margin (1020 s parent watchdog). Increase before running to cover any longer resolved bound including repeated windows and delays plus that margin. If no finite bound can be justified, report T6 blocked for replanning. Set no shorter runner limit. A kill, signal, wrapper timeout, setup error or missing evidence always fails. Never race the SDK with a synthetic rejection.

### Commands for development and testing

Run from the root with the verified prerequisites. Keep 8080 free for T6 and let the CLI own startup and shutdown for T4–T5.

```bash
nvm use
unset grpc_proxy https_proxy http_proxy GRPC_PROXY HTTPS_PROXY HTTP_PROXY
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
- Name each permission subtest by context, path and operation. For manual evidence inspect named subtest results for both identities and every operation, confirm rules loading and Admin read-back, and record counts and cleanup. Independently check an anonymous GET with `curl --noproxy '*' -i 'http://127.0.0.1:8080/v1/projects/demo-fiscaldesk/databases/(default)/documents/accounts/manual-probe'` while the emulator is running. Expect HTTP 403 PERMISSION_DENIED. Use `firebase emulators:start --only firestore --project demo-fiscaldesk --config firebase.json` for a separate manual session if needed. Stop with Ctrl+C.

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | All five requirements are covered without stubs | N/A |

Scoped reads (06), fixtures (08), authentication (09) and deployment (20) remain separate roadmap work. No bypass, CRUD, seed script or paid service.

## Size

- About 120 changed production lines across four files (module 90, manifest 6, configuration 16, rules 8). One runtime dependency. Tests, generated lockfile and documentation excluded.
- Fits 300 lines, 10 files and one runtime dependency. Check additions plus deletions against main before review.

## Risks

- Ambient configuration or a warm client could bypass validation. Validate before every operation and exercise negative cases after a successful connection.
- An open emulator or privileged test client could conceal rules defects. Verify the CLI-loaded rules with both client contexts and independent Admin state checks.
- SDK retries may prolong the stopped test. Use the verified T6 budget. Require natural SDK failure even when retries take several minutes.
- Cloud integration remains unassigned. Task 20 allows configuration only. Removing emulator settings fails closed. Preserve the operation interface and discuss a separate backend change with the student after ownership verification (09) and before core assessment after 15. This proposal changes no roadmap item.
- Future live access needs explicit selection, TLS, no emulator variables, fallback or synthetic identity, least-privilege runtime credentials, deployed restrictive rules, indexes and two-user verification. Local evidence proves no live access capability. Obtain approval before billing.

## Changes since the previous version

- C1 adds repeated proxy rejection and trapped cold and warm tests with synthetic values.
- C2 requires independent proof of callback entry for each marker failure.
- C3 specifies the read, resolved retry analysis, watchdog calculation and evidence of SDK rejection.
- Step 1 reconciles Java 21 with CLI 16 requirements. Risks record the separate cloud decision.
