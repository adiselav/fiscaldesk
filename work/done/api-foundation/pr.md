---
task: api-foundation
artifact: pr
branch: api-foundation
base: main
updated_commit: none
pr: https://github.com/adiselav/fiscaldesk/pull/1
---

# feat(api-foundation): add the standalone Express API and public health check

## Summary

Developers can start the FiscalDesk API locally and check its health without a frontend or external services.
The package includes HTTP tests for JSON parsing, routing, error handling and request logs.

## Changes

- Set up an independent Express 5 ES module package in `api/package.json` with a committed lockfile and strict linting in `api/eslint.config.js`.
- Start the listener in `api/src/server.js` on the configured port or 3000 by default. Invalid values trigger one Romanian warning and fall back to 3000.
- Serve public `GET /health` in `api/src/app.js`, parse JSON up to 100 KiB before routing and return stable codes with Romanian messages for 400, 413, 404 and 500.
- Log only the method and final status of completed requests. Preserve ended responses and interrupt unfinished ones on late errors without logging exceptions (F1).
- Cover startup and real HTTP behavior with temporary listeners in `api/test/server.test.js` and `api/test/app.test.js`.

## How to test

```bash
nvm use
npm --prefix api ci
npm --prefix api test
npm --prefix api run lint
env -u PORT npm --prefix api run dev
```

From a second WSL terminal, run `curl -i http://localhost:3000/health`. Expect HTTP 200, exactly `{"status":"ok"}` and a single `GET 200` log. Direct `GET /api/health` should return 404.

POST an application/json array to an unknown path. Expect 404 at 102400 bytes, 413 at 102401 bytes and 400 for incomplete JSON. Check that errors and logs omit request details.

Stop the server between runs. Repeat the health check with `PORT=3101 npm --prefix api run dev` on 3101 and `PORT=invalid npm --prefix api run dev` on 3000. Only the invalid case should warn. Stop the last server.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 2 | approved |
| Tests | `test-report.md`, round 1 | pass |

All 10 tests passed and lint reported zero errors and warnings. The reviewed commit `242dac0` and tested commit `a7645b7` contain the same application and test files.

## Tech debt

- None

## Follow-ups

- web-foundation: Verify that Vite on port 5173 forwards relative `GET /api/health` to Express on port 3000 as `GET /health`.
