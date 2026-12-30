---
task: api-foundation
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Express API foundation

## Summary

Create an independent Express 5 package with a public health check and configurable local startup.
Parse JSON before routing, return predictable Romanian errors and log only completed methods and statuses.
Exercise the real HTTP pipeline with Node's test runner and temporary listeners.

## Context

- `work/api-foundation/scope.md` v1 defines R1–R8. This is the first plan and there is no critique.
- `README.md` and the checkout contain no API package, lockfile, shared middleware or tests to reuse.
- `docs/ARCHITECTURE.md` D1 keeps packages independent. Express receives unprefixed requests (FE-2).
- `AGENTS.md` specifies Ubuntu WSL, Node 24.24.0 via NVM, bundled npm and no API build.
- `docs/TECH_DEBT.md` and `docs/KNOWN_ISSUES.md` list no existing constraints or defects.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `api/package.json` | create | Private ES module package, scripts and dependencies |
| 2 | `api/package-lock.json` | create | Generated npm dependency tree |
| 3 | `api/eslint.config.js` | create | Flat configuration for source, configuration and tests |
| 4 | `api/src/app.js` | create | Application factory, request logging, parsing, health and error responses |
| 5 | `api/src/server.js` | create | Port selection and executable entry point |
| 6 | `api/test/server.test.js` | create | Startup configuration and listener checks |
| 7 | `api/test/app.test.js` | create | HTTP tests, synthetic handlers and log capture |

## Steps

### Step 1. Set up the package

During development, select Node with `nvm use` at the repository root. Create the private manifest with
`type: module`, `dev: node src/server.js`, `test: node --test` and `lint: eslint . --max-warnings 0`.
Use `npm --prefix api install express@5.3.0` and `npm --prefix api install -D eslint@10` to generate the lockfile.
Configure ESLint for JavaScript modules with error rules for undefined names, unused variables,
unreachable code and duplicate keys. Import Node built-ins explicitly. Keep relative imports inside
the package with explicit .js extensions and use named application exports (JS-1).

### Step 2. Assemble the HTTP pipeline

Export `createApp({ log = console.log, router = express.Router() } = {})` from app.js.
Create a fresh Express application per call. Register the completion callback first (SEC-2).

```js
app.use((req, res, next) => {
  res.once("finish", () => log(req.method, res.statusCode))
  next()
})
```

Mount `express.json()` with its default strict parsing and 100 KiB limit. Register GET /health,
then mount the supplied router, empty during normal startup. Tests can inspect parsed bodies and
trigger exceptions here without adding public diagnostic endpoints. Finish with a catch-all 404
middleware followed by a four-argument error middleware. Use one fixed response table for both.

### Step 3. Contain errors

Use English machine codes and fixed Romanian messages (JS-2). Select only known parser failures.
Never serialize or log the error, request data, headers or URL (SEC-2). Keep the fourth argument
so Express recognizes the handler. Avoid a second response if headers have already been sent.

```js
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  if (error.type === "entity.parse.failed" && error.status === 400) {
    return sendError(res, 400)
  }
  if (error.type === "entity.too.large" && error.status === 413) {
    return sendError(res, 413)
  }
  return sendError(res, 500)
})
```

### Step 4. Start only from the entry point

Export `selectPort(value, warn = console.warn)` and `start(value = process.env.PORT)`.
Have start return the server from `createApp().listen(selectPort(value))`. Call start only under
`if (import.meta.main)` so importing either module opens no socket. Pass a number to listen.

```js
if (value === undefined) return 3000
const port = Number(value)
if (/^[0-9]+$/.test(value) && port >= 1 && port <= 65535) return port
warn("PORT este invalid. Se folosește portul 3000.")
return 3000
```

## Interfaces and data

- `PORT` accepts decimal digits including leading zeros. Missing means 3000 silently. Invalid means 3000 with one warning.
- Public `GET /health` returns 200 application/json with exactly `{"status":"ok"}`. No authentication or storage.
- For application/json, valid objects and arrays through 102400 bytes reach routing. Parser failures take precedence over 404.
- Unmatched paths with no body or valid JSON include direct `GET /api/health`. No prefix rewrite in Express.
- Error bodies are JSON objects with exactly `code` and `message`. The proposed contract is below.

| HTTP | Code | Message |
| --- | --- | --- |
| 400 | INVALID_JSON | Corpul cererii conține JSON invalid. |
| 413 | PAYLOAD_TOO_LARGE | Corpul cererii este prea mare. |
| 404 | NOT_FOUND | Resursa nu a fost găsită. |
| 500 | INTERNAL_ERROR | A apărut o eroare internă. |

Express 5.3.0 is the only direct runtime addition. ESLint 10.x is development-only.
Commit exact resolutions in the lockfile. No data model changes or external services.

## Tests

Use node:test, node:assert/strict and native fetch (TEST-1, TEST-2). Bind app fixtures to
127.0.0.1 on port 0, await listening and use the assigned port. Register teardown immediately
with t.after, consume responses and await server closure even on failure. Use isolated log collectors.

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | api/test/server.test.js | Missing selects 3000 silently. Check 1, 03001 and 65535 without warnings. Start on an available nondefault decimal port, verify bound port and fetch /health. | R1, R3 | new |
| T2 | api/test/server.test.js | Empty, whitespace, letters, mixed digits, signed, fractional, hex, exponent, 0 and 65536 each select 3000 and emit only the fixed warning once. | R2 | new |
| T3 | api/test/app.test.js | GET /health without credentials returns 200, JSON content type and exact object. | R3 | new |
| T4 | api/test/app.test.js | POST application/json to a test router. Compare received objects and arrays deeply, including exactly 102400 bytes measured with Buffer.byteLength. | R4 | new |
| T5 | api/test/app.test.js | POST malformed JSON and a valid 102401-byte document to an unknown path. Expect 400 and 413 respectively before routing. | R4, R6 | new |
| T6 | api/test/app.test.js | GET /api/health and another unknown path without a body, plus POST valid JSON to an unknown path, return 404. | R5, R6 | new |
| T7 | api/test/app.test.js | Throw a marked error with a misleading status in the test router. Expect 500. For all four failures verify JSON content type and exact safe code/message pairs. | R6 | new |
| T8 | api/test/app.test.js | For 200, 400, 413, 404 and 500 assert exactly one log call with only method and final numeric status. Include distinct synthetic markers in URL, query, authorization, body and exception. | R7 | new |
| T9 | Both suites and package scripts | Clean install, all tests exit naturally and lint succeeds with zero warnings and errors. | R8 | new |

No existing tests to rerun. During development run these checks from the root after generating the lockfile.

1. `npm --prefix api ci` restores the locked dependencies.
2. `npm --prefix api test` runs both suites once and exits successfully without forced termination.
3. `npm --prefix api run lint` exits zero with no errors or warnings.
4. In separate WSL terminals, run `env -u PORT npm --prefix api run dev` and
   `curl -i http://localhost:3000/health`. Expect 200 and the exact health JSON. Stop the process.
   Repeat with `PORT=3101 npm --prefix api run dev` and `curl -i http://localhost:3101/health`.
   Finally run `PORT=invalid npm --prefix api run dev`, verify the single safe warning and repeat
   the 3000 probe. Stop each server before the next run. No API build or web checks apply.

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | All R1–R8 are covered. Vite proxy verification belongs to web-foundation (FE-2). | N/A |

## Size

- Production estimate of 120 added lines across 4 files (manifest 20, lint 15, app 65, server 20).
- The branch currently adds only scope documentation against main. Count additions plus deletions
  across the task including handwritten configuration, excluding tests, documentation and generated lockfile.
- Fits 300 lines, 10 files and one direct runtime dependency (Express).

## Risks

- A fixed test port may already be occupied. For T1 release a temporary OS-assigned port before
  starting the server and retry selection on EADDRINUSE. Keep other port cases pure.
- Parser errors can include the raw payload. The fixed table and exact log assertions prevent disclosure.
- Middleware order can hide parser failures or log a premature 200. T5 and T8 cover both regressions.
