---
task: api-foundation-fixes
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: api-foundation-fixes

## Increment 1: Capture both regressions

- Commit: 88a6c3f test(api-foundation-fixes): reproduce JSON parser and inherited proxy failures
- Changes: api/test/app.test.js adds header overrides, a counted POST fixture and console checks.
- Changes: api/test/firestore.test.js seeds six independent keys, isolates Admin and compares restored state and hooks.
- Decisions: Flush pending runner output before trapping streams. The first asynchronous exit check intercepted 27 reporter writes and obscured earlier results.
- Tests: T1 and T2 each returned 500 instead of 415. T3 partial matches and T4 supported bodies passed. T6 and T7 failed with inherited proxies. The existing operation failure test recorded zero entries instead of one.
- Review focus: Exact bodies and logs, independent failures and outer cleanup even on assertion failure.
- Deviation from the plan: Rechecked the affected Firestore file to diagnose reporter interference and confirm the regression after flushing.

## Increment 2: Classify parser failures narrowly

- Commit: 962c5c6 fix(api-foundation-fixes): distinguish unsupported JSON charsets and content encodings
- Changes: api/src/app.js maps two numeric status and type pairs to fixed Romanian payloads.
- Decisions: None beyond the plan.
- Tests: T1–T4 passed, including zero dispatch for unsupported bodies and one entry for each control.
- Review focus: Strict matching after the late-response and 400/413 guards, without reflecting request data.
- Deviation from the plan: None.

## Increment 3: Isolate inherited proxies

- Commit: 14ae1ef test(api-foundation-fixes): isolate inherited proxies inside offline callbacks
- Changes: api/integration/support.js clears six keys after snapshotting, checks explicit overrides and limits bypass cleanup to proxy cases.
- Changes: api/test/firestore.test.js observes each single injection with both valid demo settings before delegating.
- Decisions: Compare proxy values as booleans to avoid printing inherited values on mismatch.
- Tests: T6–T9 and T11 passed under six proxies, including all nine T7 combinations and cold rejection.
- Review focus: Existing finally restores hooks and environment. Production validation is unchanged.
- Deviation from the plan: None.

## Increment 4: Prove restoration and isolate rejection causes

- Commit: be80e1c test(api-foundation-fixes): pair invalid Firestore targets with successful controls
- Changes: api/test/firestore.test.js shares the cold settings matrix with paired checks under six inherited proxies.
- Decisions: A generator yields the same inputs for both passes. A separate module owns the paired client.
- Tests: T10 checks absent proxies and exact inputs before rejection and one successful dispatch after correction. T8 repeats single injections on the cached client before a final successful call.
- Review focus: Ambient values survive correction, including when both required fields were missing. The callback never performs database I/O.
- Deviation from the plan: None.

## Commands

| Command | Result |
| --- | --- |
| with_proxies node --test api/test/app.test.js api/test/firestore.test.js | Expected regression failures. Both HTTP cases returned 500. Reporter writes obscured Firestore results. |
| with_proxies node --test api/test/firestore.test.js | Before correction after reporter flush, 2 passed and 4 failed. After isolation, 6 passed. |
| node --test --test-name-pattern='unsupported\|partial matches\|UTF-8' api/test/app.test.js | 4 passed after HTTP correction |
| npm --prefix api test with all six keys unset | Fixed a generator syntax error during extraction, then 21 passed |
| with_proxies npm --prefix api test | 21 passed |
| npm --prefix api run lint | 0 errors, 0 warnings |

## Notes for testing

- Ubuntu WSL, Node 24.24.0 via nvm use, installed optional Firestore client. Use the subshells in plan.md. Neither final run skipped or cancelled tests.
- No API build script. No emulator or cloud access required. Production changes total 15 additions in api/src/app.js with no dependency changes.
