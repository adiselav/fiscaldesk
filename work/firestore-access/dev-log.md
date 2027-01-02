---
task: firestore-access
artifact: dev-log
plan_version: 2
round: 2
status: done
---

# Development log: firestore-access

## Increment 1: Prepare local tools

- Commit: `839a0a7` build(api): pin Firebase Admin and rules testing dependencies
- `api/package.json` pins Admin 14.7.0 at runtime and rules-unit-testing 6.0.0 with Firebase 13.5.1 for development.
- `api/package-lock.json` includes the optional Firestore client. Compared every pre-existing package path and version with HEAD before commit. No upgrades.
- Decisions and review focus: user-local Temurin 25.0.5.1+2 LTS (Adoptium SHA-256 verified), CLI 16.0.1 and emulator 1.23.0. No CLI dependency.
- Tests: T7–T9 baseline passed. No deviation.

## Increment 2: Configure a single local database

- Commit: `94b7486` feat(firestore-access): restrict the local emulator and deny direct access
- `firebase.json` binds Firestore to IPv4 loopback on 8080, selects repository rules, disables UI and enables single-project mode.
- `firestore.rules` denies recursive reads and writes in rules v2.
- Decisions and review focus: only the default database, no competing grants. No deviation.
- Tests: manual anonymous GET from plan under emulators:exec returned HTTP 403 PERMISSION_DENIED, false for get at L5. CLI started without rules warnings and stopped. T5 exercises both contexts in increment 3.

## Increment 3: Implement the API boundary

- Commit: `d74cbb0` feat(api): isolate Firestore operations and verify emulator permissions
- `api/src/firestore.js` validates before lazy imports, after imports and before dispatch. One private promise shares initialization and resets on failure. Only the dedicated app reference survives a failed client setup. SDK and operation failures yield fresh Romanian errors.
- `api/test/firestore.test.js` covers silent imports without listeners (T1), invalid and ambient settings (T2–T3), cold proxies (T3a) and separate synchronous and asynchronous failures with one proven entry each (C2).
- `api/integration/support.js` shares environment restoration, output checks, socket traps, safe error assertions and named Admin teardown. This extra test-only file avoids duplicating the isolation checks across three entry points.
- `api/integration/firestore.js` covers T4 Admin create/read/delete/absence, cached invalid settings, warm proxies and recovery. T5 checks anonymous and simulated owner get/list/create/update/delete on accounts, transactions and nested notes. All 30 returned exact permission-denied. Admin checked both documents before and after each operation. Per-case deletes, context cleanup and Admin teardown completed.
- `api/integration/unavailable.js` runs T6 in a plain child. One callback, real local refusal during get, SDK rejection and unchanged rethrow, no successful or blocked connection, boolean IPC evidence, exact safe stdout, empty stderr and normal exit were required.
- Review focus (C1): grpc-js http_proxy.js checks grpc_proxy, https_proxy and http_proxy in order. Reject all three and uppercase variants even with bypass lists. Keep the environment stable throughout operations. Offline tests forbid every connect. Real tests allow only 127.0.0.1:8080 and assert independently of caught SDK errors.
- Minimal adjustment (C4): CLI injects FIREBASE_EMULATOR_HUB. Remove only that variable in the integration child before importing rules-unit-testing to prevent Hub discovery outside the allowed endpoint. The actual run reported "Removed CLI Hub in test child". The explicit demo-fiscaldesk project and Firestore host/port remained in effect. Parent CLI retained and stopped its Hub normally.

### T6 retry calculation (C3)

Inspected the installed sources and generated lock before running. Firestore 9.4.1 DocumentReference.get calls getAll, then DocumentReader and requestStream for BatchGetDocuments. No progress on a closed port means no DocumentReader restart. Firestore _retry allows five attempts. Firestore API 0.7.1 configures a 300 s method timeout and a 600 s retry budget. The generated stream descriptor leaves GAX streaming retries opt-in. google-gax 6.18.1 createApiCall uses addTimeoutArg for the RPC deadline and StreamProxy delegates to retry-request 9.2.0. Its two default no-response retries have delays capped by remaining time in a 600 s window. grpc-js 1.14.7 connection attempts remain within the RPC deadline.

Allow a final 300 s RPC per window. Outer backoff starts at zero, then 1, 1.5, 2.25 and 3.375 s with up to 50% jitter. Conservative bound 5 × (600 + 300) + 12.1875 = 4512.1875 s. Adding 120 s and rounding up gives a 4633 s parent watchdog. Termination fails the test. Actual natural rejection passed in 43.96 s and again in 40.78 s after fixing the explicit node:url import flagged by lint.

## Increment 4: round 2: F1

- Commit: `26e9c3a` fix(api): reject pre-existing Firebase Admin apps with the reserved name
- `api/src/firestore.js` checks the Admin registry immediately before first creation. A reserved name collision yields FIRESTORE_UNAVAILABLE before client access, even with identical options.
- `api/test/firestore.test.js` uses a fresh module import to keep T3 independent. The fixture owns the matching app and unused client, checks identity and the ability to configure the client, then terminates and deletes them by reference.
- Decisions and review focus: no await between the registry check and creation. Retain the private app on client setup failure and reset only the failed promise. A collision leaves no private app.
- Tests: F1 requires the exact safe error, zero callback entries, connections and output, then successful initialization and reuse of the new client after owner cleanup. No plan deviation.

### Round 2 verification

| Command | Result |
| --- | --- |
| `node --test --test-name-pattern=F1 api/test/firestore.test.js` before the fix | Failed as expected with Missing expected rejection. |
| `npm --prefix api test`, `npm --prefix api run lint` | 14/14 passed including F1 and independent T3 failures. No lint errors or warnings. No API build script. |
| Plan stopped-emulator command | T6 passed 1/1 in 41.26 s with real refusal. Installed retry versions match increment 3. Lock and 4633 s watchdog unchanged. |
| Plan emulators:exec command | T4 and T5 passed 33/33, including warm guards, Hub removal and all 30 denials with unchanged data. No rules warnings or remaining emulator listeners. |

No skips. Retained prior web and manual rules evidence because neither changed. Against main, 88 production lines (7 manifest, 60 module, 13 configuration, 8 rules), four files and one runtime dependency. No new debt or placeholders.

## Commands

| Command | Result |
| --- | --- |
| `nvm use`, `java -version`, `firebase --version` | Node 24.24.0, npm 11.21.3, Temurin 25.0.5.1+2, CLI 16.0.1 |
| `npm --prefix api install --package-lock-only --include=optional`, `npm --prefix api ci --include=optional`, plan npm ls | Passed, 0 audit vulnerabilities. npm reported install-script notices and deprecated node-domexception. |
| `npm --prefix api test` | 10 baseline, 13 final passed, no skips |
| `TZ=Europe/Bucharest npm --prefix web test` | 50 passed in 4 files |
| `npm --prefix api run lint`, `npm --prefix web run lint` | Both clean, zero warnings |
| `npm --prefix web run build` | Passed. No API build script. |
| Plan stopped-emulator command | T6 passed, 1/1 |
| Plan emulators:exec command | T4–T5 passed, 33/33 including parent tests, no skips or rules load warnings |

## Notes for testing

- From the root in Ubuntu WSL run nvm use, then use the plan commands with a clean environment and the following local tool settings.
  ```bash
  export PATH="$HOME/.local/jdk-25.0.5.1+2/bin:$HOME/.local/fd-cli/node_modules/.bin:$PATH"
  export CI=true XDG_CONFIG_HOME="$HOME/.local/fd-cli/config"
  ```
- Check firestore.rules exists before launch. Run T6 with port 8080 closed. CLI owns the running tests. Only synthetic local data was used. No live access was tested or enabled.
- Unchanged web checks were run once. No temporary listeners remained on 3000, 5173, 8080, 9150, 4400 or 4500.
- Against main, production additions plus deletions total 83 (manifest 7, module 55, configuration 13, rules 8), four files and one runtime dependency. No placeholders or new debt.
