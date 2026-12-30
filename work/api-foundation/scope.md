---
task: api-foundation
artifact: scope
version: 1
status: confirmed
branch: api-foundation
roadmap_item: api-foundation
---

# Scope: Express API foundation

## Goal

Developers can start the standalone FiscalDesk REST API locally, check its health and verify its HTTP behavior without running the frontend or external services.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Start the API with npm and respect PORT. | Running `npm --prefix api run dev` listens on the configured decimal port from 1 to 65535 or on 3000 when PORT is absent. |
| R2 | Recover from invalid PORT settings. | An empty, nonnumeric or out-of-range PORT selects 3000 and emits a Romanian warning without echoing the value. |
| R3 | Expose a public health check. | GET /health returns HTTP 200 with exactly `{"status":"ok"}` as JSON. |
| R4 | Parse application/json within the Express default limit. | Valid JSON objects and arrays up to 100 KiB reach downstream handling as parsed values, malformed JSON returns 400 and oversized JSON returns 413. |
| R5 | Reject unmatched routes. | Requests with no body or valid JSON to unknown paths, including GET /api/health directly on Express, return 404. |
| R6 | Return safe JSON errors. | Each 400, 413, 404 and unexpected 500 response contains a stable error code and safe Romanian message without input or internal details. |
| R7 | Log requests safely. | Each completed request logs only its HTTP method and final status, including failures, with no URL, headers, body or error details. |
| R8 | Verify the API independently. | From a clean npm install using the committed lockfile, `npm --prefix api test` covers R1–R7 with node:test and exits without a persistent server, and `npm --prefix api run lint` reports zero errors and warnings. |

## Out of scope

- Vue, web scaffolding, Vite configuration, Firebase, storage, authentication, accounts, transactions, CRUD, fiscal logic, optional features, deployment and paid services.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Node fetch with a temporary local listener | Real HTTP with no extra package | Tests must close the listener | Chosen |
| Supertest with node:test | Manages temporary ports | Extra development dependency | Rejected |
| Direct handler calls alone | No sockets | Misses HTTP routing and parser integration | Rejected |

Sources:

- [Express 5.3.0](https://github.com/expressjs/express/releases/tag/v5.3.0), [JSON parser](https://expressjs.com/en/5x/api/express/), [parser errors](https://expressjs.com/en/resources/middleware/body-parser/)
- [Node test runner](https://nodejs.org/download/release/latest-v24.x/docs/api/test.html), [Fetch](https://nodejs.org/api/globals.html#fetch), [Supertest](https://github.com/forwardemail/supertest), [ESLint](https://github.com/eslint/eslint/releases), [Vite proxy](https://vite.dev/config/server-options#server-proxy)

## Constraints and assumptions

- Ubuntu WSL, NVM Node.js 24.24.0, bundled npm, JavaScript ES modules, Express 5 and ESLint as a development tool with `--max-warnings 0`.
- Express receives unprefixed paths on port 3000 by default. The future Vite proxy removes /api once and preserves the query string.
- Use synthetic requests for success and failure cases and verify the running API locally. No API build step.

## Impact

- Code areas touched: api/ package manifest, lockfile, lint configuration, application, startup and tests.
- Blast radius: low because no existing application or data store is affected.
- Increment budget: fits the roadmap estimate of 85–145 changed production lines in 4–6 files and one direct runtime dependency (Express).
- Count additions plus deletions across the branch against main, including manifests and handwritten configuration. Exclude only tests, documentation and demonstrably generated files. Caps are 300 lines, 10 files and one new direct runtime dependency. Development tools are excluded from the dependency cap. Plan limit is 200 lines.

## Follow-ups

- web-foundation: verify relative GET /api/health through Vite on 5173 reaches Express on 3000 as GET /health.

## Open questions

- None
