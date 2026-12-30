---
task: api-foundation
artifact: dev-log
plan_version: 1
round: 2
status: done
---

# Development log: api-foundation

## Increment 1: 1. Set up the package

- Commit: `e5c222f` chore(api-foundation): set up the Express package and ESLint
- Changes:
  - `api/package.json` defines the private ES module package, three scripts and dependencies.
  - `api/package-lock.json` records npm resolutions.
  - `api/eslint.config.js` enables the four required checks for all JavaScript files.
- Decisions: Use npm's default version ranges with the locked dependency tree.
- Tests: T9 clean install passed. The runner exited with zero tests at setup and lint passed.
- Review focus: Express is the sole runtime dependency. The lint gate rejects warnings.
- Deviation from the plan: None.

## Increment 2: 2. Assemble the HTTP pipeline

- Commit: `471822d` feat(api-foundation): assemble the HTTP pipeline and public health check
- Changes:
  - `api/src/app.js` creates isolated apps, logs completion, parses JSON, serves health and installs the router and final handlers.
  - `api/test/app.test.js` exercises real HTTP requests and checks the exact response and log arguments.
- Decisions: Use Node's asynchronous server disposal in teardown to await closure. Keep the echo route in the test router only.
- Tests: T3 public health, T4 parsed objects and arrays through 102400 bytes, T6 unmatched routes and T8 completion logs for 200 and 404. Three tests and lint passed.
- Review focus: Logging precedes parsing. The direct client prefix remains unmatched.
- Deviation from the plan: None.

## Increment 3: 3. Contain errors

- Commit: `69a0b60` feat(api-foundation): contain parser and unexpected errors
- Changes:
  - `api/src/app.js` maps matching parser types and statuses to fixed 400 and 413 responses and keeps other failures generic.
  - `api/test/app.test.js` adds invalid and oversized requests and a synthetic exception with a misleading status.
- Decisions: The test context automatically restores the console.error mock after the marked request, as suggested in critique round 1.
- Tests: T5 checks parser precedence at malformed input and 102401 bytes. T7 verifies the exact safe 500. T8 checks failure logs and absence of console.error output. Five tests and lint passed.
- Review focus: A status alone cannot select a parser error. The log assertions exclude every request marker.
- Deviation from the plan: None.

## Increment 4: 4. Start only from the entry point

- Commit: `888954c` feat(api-foundation): start the API on the configured port
- Changes:
  - `api/src/server.js` validates decimal ports, warns safely on invalid input and starts only on direct execution or an explicit start call.
  - `api/test/server.test.js` covers port selection and a real listener started from the environment.
- Decisions: Bound the port collision retry to three attempts to avoid hanging. T1 temporarily sets PORT and restores its previous state in teardown per critique round 1.
- Tests: T1 checks default, boundaries, leading zeros and health on the selected port. T2 checks invalid forms and the exact warning. T9 completed with both test files and zero lint problems.
- Review focus: Full-string validation, numeric listen argument, environment restoration and listener cleanup.
- Deviation from the plan: None.

## Increment 5: round 2: F1

- Commit: `96914e7` fix(api-foundation): contain late response errors without logging exceptions
- Changes:
  - `api/src/app.js` leaves ended responses intact and destroys unfinished responses without passing the exception to the socket or Express.
  - `api/test/app.test.js` shares a production-mode HTTP listener and checks completed and interrupted responses with marked errors.
- Decisions: Use writableEnded to preserve pending writes after end(). Keep the fourth argument for Express error dispatch with a single-line lint exemption. Wait for deferred callbacks before inspecting console.error.
- Tests: Both F1 regressions failed before the fix with one console.error call each. The completed case verifies exact JSON and one GET 200 log. The partial case waits for the client to read the first chunk, then verifies interruption and no completion log. Both now pass without error output (R7, SEC-2, TEST-2).
- Review focus: The partial response must neither hang nor appear complete. The test timeout bounds the read and cannot satisfy the expected stream failure.
- Deviation from the plan: Step 3 forwarded late errors to Express. Its final handler schedules logging before checking headers, exposing exception details. F1 replaces only that branch. The pre-header JSON contract remains unchanged.

## Commands

| Command | Result |
| --- | --- |
| `nvm use` | Node 24.24.0 and npm 11.21.3 in Ubuntu WSL |
| `npm --prefix api ci` | Installed 143 packages from the generated lockfile |
| test: `npm --prefix api test` | 10 passed, 0 failed in round 2, natural exit |
| lint: `npm --prefix api run lint` | 0 errors, 0 warnings |
| `env -u PORT npm --prefix api run dev` | GET /health on 3000 returned 200 |
| `PORT=3101 npm --prefix api run dev` | GET /health on 3101 returned 200 |
| `PORT=invalid npm --prefix api run dev` | One fixed Romanian warning, GET /health on 3000 returned 200 |

Install and manual startup results are from round 1. Round 2 changed neither dependencies nor startup and ran the full API suite and lint.

## Notes for testing

- From the root, run the install and startup commands above. In a separate WSL terminal use `curl -i http://localhost:3000/health`, adjusting the port for 3101. All three probes returned exactly `{"status":"ok"}` and logged `GET 200`. Each server was stopped after its probe.
- Tests use synthetic requests. The echo and throwing handlers exist only in the test router. No external service is required.
- No API build script or web package exists. Proxy verification remains part of web-foundation.
- Against main, 87 production lines (12 lint configuration, 16 manifest, 42 application, 17 startup) across four files and one direct runtime dependency. Tests, documentation and the generated lockfile are excluded.
