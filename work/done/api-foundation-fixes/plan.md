---
task: api-foundation-fixes
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: JSON parser errors and offline Firestore test isolation

## Summary

Return distinct, fixed HTTP 415 responses for unsupported JSON charsets and content encodings.
Clear inherited proxy settings only for the lifetime of each offline test callback.
Prove each rejection has the intended cause with route counters, callback counts and successful controls.

## Context

- `api/src/app.js` logs on finish and parses before routing. Only 400 and 413 parser pairs are recognized. Both 415 pairs currently fall through to 500.
- Installed body-parser 2.4.0 produces `charset.unsupported` and `encoding.unsupported` with numeric status 415. Reuse Express parsing and the existing four-argument handler (architecture D13).
- `api/src/firestore.js` checks project, host and proxies together before initialization, after imports and before dispatch. Any inherited proxy can hide a missing validation or block a valid callback (D16).
- `offline` already snapshots the environment and traps connections and writes. Only `checkProxies` explicitly cleans proxies today. Running integration tests also reuse `checkInvalid` and `checkProxies` on a warm client.
- Keep this corrective increment on `api-foundation-fixes` with prescribed English commits (GIT-1/2). Existing web debt and known issues are unrelated.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `api/test/app.test.js` | modify | Exercise parser failures, lookalikes and supported bodies over HTTP |
| 2 | `api/test/firestore.test.js` | modify | Exercise inherited environments, cleanup and paired configuration controls |
| 3 | `api/src/app.js` | modify | Map only the two additional parser pairs |
| 4 | `api/integration/support.js` | modify | Scope proxy cleanup to offline callbacks and verify intentional overrides |
| 5 | `work/api-foundation-fixes/dev-log.md` | create | Record development evidence and check results |
| 6 | `work/api-foundation-fixes/tech-debt.md` | create | Record development debt assessment |

## Steps

### Step 1. Capture both regressions before fixing them

Use JavaScript ES modules and node:test with synthetic markers (JS-1/2, TEST-1/2). Add T1–T4 first.
Extend `fixture` with optional POST header overrides merged last. Retain bearer marker, exact JSON, content type and exact per-request log checks.
Use a counted test-only POST route that echoes parsed JSON. Send a valid nonempty object to that same route for each failure and success.
Check entry deltas after each response and spy on console.error. Use separate throwing routes or cases for T3 and prove each throw was reached.

Add T6–T7 after existing Firestore tests (use a dedicated query-suffixed import and finally close Admin for T6) using an independent literal list of all six proxy keys.
Run the two test files against unchanged helpers and production code with the inherited environment below.
Record each original 500 instead of 415 and the proxy presence or configuration failure on a valid operation.
Use separate top-level tests for T1 and T2. Keep failures independent so one failing assertion cannot prevent the other defect from being observed. Do not retain expectations for broken behavior.

### Step 2. Classify parser failures narrowly

After the existing headers-sent and 400/413 branches, before the 500 fallback, use two fixed payloads from the interface table (JS-2, SEC-2).
Keep the numeric error table for existing responses. Use separate constants for the two 415 bodies.

```js
if (error.status === 415 && error.type === "charset.unsupported") {
  return res.status(415).json(unsupportedCharset)
}
if (error.status === 415 && error.type === "encoding.unsupported") {
  return res.status(415).json(unsupportedContentEncoding)
}
```

Never reflect parser fields or classify by message, header, status alone or type alone. Preserve middleware order, parser defaults, finish logging and late-error handling.

### Step 3. Isolate only inherited settings

In support.js derive the six names from the existing three proxy names and uppercase variants. Keep bypass-list cleanup local to intentional proxy cases.
In `offline`, retain the original snapshot before any changes. Inside its guarded try, immediately before dispatch, use

```js
for (const key of proxyKeys) delete process.env[key]
await run()
```

Keep the existing finally path restoring both stream writers, removing added keys, reassigning saved values including empty strings, restoring the socket hook and checking blocked attempts and writes.
Do not clear settings between callback entry and production validation. Leave production proxy checks, exact demo target, Admin ownership, rules and integration launch environment intact (SEC-2).
Keep `checkInvalid` overrides inside offline after cleanup. Verify all six absent at entry and check actual proxy presence and values against explicit overrides immediately before the call.
Keep `checkProxies` injecting each single nonempty proxy with valid settings and cleared bypass variables. Wrap the real function passed to `checkProxies` to record the sole populated key per call and compare the resulting list against the independent six names.

### Step 4. Prove restoration and isolate rejection causes

Run process-global fixtures serially. Save the real outer state before seeding, restore it in a separate finally even on assertion failure.
Use absent, all populated with distinct synthetic values, and mixed absent/empty/populated proxy fixtures.
For each exit mode capture presence and value for each seeded key and references to stdout.write, stderr.write and Socket.prototype.connect before offline.
Inside assert all six absent and guards installed, then add or change keys. For synchronous throw use a plain callback. For rejection await a turn before throwing.
Assert identity of each propagated sentinel, then compare snapshots and function identities before outer cleanup. Never print real environment values.

Retain the existing cold invalid matrix and cold proxy checks before any successful initialization of the default module.
For T10 run the same matrix with all six proxies seeded outside offline, including both missing and both ambient variants.
Use a test-local wrapper passed to `checkInvalid` to verify proxy absence and exact target settings (including missing keys) at invocation, then delegate to real `withFirestore`.
After each rejection repeat under identical ambient inputs in a fresh offline block, correcting only the invalid field(s). Assert one entry and a returned sentinel without database I/O.
Use a distinct query-suffixed module import as in F1 for this paired matrix after the original cold tests and cleanup. Reuse its client through the matrix and close Admin in finally.
Exercise all six proxies again after successful initialization, then confirm valid cached dispatch. Keep collision and retry fixtures separate and clean up before changing module instances.
Count calls outside operations and assert after settlement so production error sanitization cannot swallow test assertions.

## Interfaces and data

Existing Express JSON middleware applies before routing on any path. For nonempty application/json requests the two new HTTP 415 JSON bodies are exactly

| Trigger | Response |
| --- | --- |
| `charset=iso-8859-1` | `{"code":"UNSUPPORTED_CHARSET","message":"Setul de caractere al cererii nu este acceptat."}` |
| `Content-Encoding: x-marker` | `{"code":"UNSUPPORTED_CONTENT_ENCODING","message":"Codificarea conținutului cererii nu este acceptată."}` |

No new routes, schemas, configuration, helper signature changes or dependencies. Keep `demo-fiscaldesk` and `127.0.0.1:8080` mandatory.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | app.test.js | ISO charset only, exact first 415, zero route entries | R1, R3 | new |
| T2 | app.test.js | Unknown encoding only, exact second 415, zero route entries | R2, R3 | new |
| T3 | app.test.js | Status 415 alone, unknown type with 415, each recognized 415 type with status 400 produce exact existing 500 INTERNAL_ERROR. T1–T3 require one POST/status log, silent console and no path, query, authorization, body, encoding or exception markers in output | R3 | new |
| T4 | app.test.js | Explicit UTF-8 and separately node:zlib gzipSync bytes with gzip header each yield 200, original object and one entry | R4 | new |
| T5 | app.test.js, server.test.js | Health, objects, arrays, 102400/102401 bytes, malformed input, missing routes, safe 500, finished and partial responses, logs and startup | R4 | existing |
| T6 | firestore.test.js | All six inherited and none set, verify fixture before entry, six absent inside, valid settings return sentinel once | R5 | new |
| T7 | firestore.test.js | Each seeded state × success, synchronous throw and asynchronous rejection restores environment and all three hooks exactly | R6 | new |
| T8 | firestore.test.js | Observe six distinct single-key injections cold and warm, exact FIRESTORE_CONFIG and Romanian message, no cause, marker, callback, socket attempt or write | R7, R8 | extend |
| T9 | firestore.test.js | Sync throw and rejected promise each enter once and pass checkUnavailable including sanitized message and stack | R7 | existing |
| T10 | firestore.test.js | Every invalid project/host row rejects proxy-free with sanitized FIRESTORE_CONFIG and zero entries, corrected counterpart succeeds once | R8 | extend |
| T11 | firestore.test.js | Imports open no listeners, foreign app remains untouched, cleanup permits retry and owned client reuse | R5, R8 | existing |

Run in Ubuntu WSL from the root with locked dependencies including optional packages. Use separate subshells so the caller's environment stays intact.

```bash
nvm use
with_proxies() (
  export HTTP_PROXY=http://127.0.0.1:1 HTTPS_PROXY=http://127.0.0.1:2 GRPC_PROXY=http://127.0.0.1:3
  export http_proxy=http://127.0.0.1:4 https_proxy=http://127.0.0.1:5 grpc_proxy=http://127.0.0.1:6
  "$@"
)
# Step 1 only, expect the regressions above
with_proxies node --test api/test/app.test.js api/test/firestore.test.js
# After corrections, require both complete runs and lint to exit zero
(unset HTTP_PROXY HTTPS_PROXY GRPC_PROXY http_proxy https_proxy grpc_proxy && npm --prefix api test)
with_proxies npm --prefix api test
npm --prefix api run lint
```

Require all cases to run without skips or cancellations and zero lint warnings or errors. No emulator, cloud credentials, external requests or web changes are needed.

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | All eight requirements fit | N/A |

## Size

- Production code is about 15–25 changed lines in one file with zero new dependencies.
- Fits the 300-line and 10-file limits. Test support, tests and workflow documents are excluded.

## Risks

- Ambient failures can mimic correct rejection. Verify actual inputs and pair each negative with successful dispatch.
- Global hooks and cached Admin state can contaminate later tests. Await all work, avoid concurrent fixtures and close each owned client before the next fixture.
