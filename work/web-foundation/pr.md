---
task: web-foundation
artifact: pr
branch: web-foundation
base: main
updated_commit: none
pr: https://github.com/adiselav/fiscaldesk/pull/2
---

# feat(web-foundation): show Express availability in the Vue client

## Summary

Developers can open FiscalDesk on desktop or mobile and check the existing Express health endpoint through Vite.
The Romanian interface checks once on load and offers a manual retry after failure.

## Changes

- Initialize a standalone JavaScript Vue 3 package with create-vue, a locked npm install and Vue as its only direct runtime dependency. Configure Vitest and ESLint in `web/`.
- Mount the Composition API component from `web/src/main.js`. In `web/src/App.vue`, send a relative `GET /api/health` and show success only for HTTP 200 with exactly `{"status":"ok"}`. Keep errors generic and hide “Reîncearcă” while pending or successful. A synchronous guard prevents overlapping retries.
- Configure `web/vite.config.js` to use strict port 5173 and forward to localhost:3000. Strip one leading `/api` segment, preserving query bytes. Express stays unchanged. This proxy is for development only.
- Cover component states, invalid responses, rapid clicks and the actual proxy configuration in `web/test/`.

## How to test

```bash
nvm use
npm --prefix api ci
npm --prefix web ci
npm --prefix api test
npm --prefix web test
npm --prefix api run lint
npm --prefix web run lint
npm --prefix web run build
```

From the repository root, run `nvm use` in each terminal. Start `npm --prefix api run dev` with PORT unset and `npm --prefix web run dev` separately.

1. Compare `/api/health` on localhost ports 5173 and 3000. Expect 200 through Vite and 404 directly. Direct `/health` returns 200. The proxy test verifies that `/api/api/health?probe=1` becomes `/api/health?probe=1` and leaves `/apix/health` alone.
2. Open http://localhost:5173 at 1366 and 360 px with cache disabled and network throttling. Check for one GET, “Se verifică conexiunea…” then “Conexiunea funcționează.” and no horizontal overflow.
3. Stop Express and reload. Expect a safe Romanian error after 502. Tab to “Reîncearcă” and press Enter. Check for one request and a hidden button until failure. Restart Express and retry to recover without reloading.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

Scope v1 confirmed and plan v1 approved. Only workflow evidence changed after review at `29f0bf5` and testing at `27eb95d`. The change uses 155/300 production lines, 7/10 files and 1/1 runtime dependency.

All seven requirements passed. Vitest passed 21/21 and node:test passed 10/10 with no skips. Both lint runs had zero errors and warnings. The Vite build passed. All eight exploratory checks passed, including desktop and mobile layout, keyboard retry, outage recovery, port fallback and JSON error handling. Query preservation was verified in the rewrite test because Express logs only method and status.

## Tech debt

- **TD-web-foundation-1 remains open.** Review accepted F1 as minor. npm rated the development findings **moderate**. Review recorded five affected entries across three advisories in the Vue Test Utils chain. The proposed forced downgrade to 2.4.11 was outside the approved range.
- Testing recorded four moderate entries (`glob`, `minimatch`, `editorconfig`, `js-beautify`), a deprecation warning for glob 13.0.7 and two additional glob advisories (GHSA-ph72-6qx5-m2gq and GHSA-w4g8-mp59-hhc3). Compatibility of the later `npm audit fix` suggestion was untested. No fixes or lockfile changes were applied in response. Web `npm audit --omit=dev` and API installation reported zero vulnerabilities.
- Refresh the lockfile when compatible patches are available and verify npm audit and Vitest.

## Follow-ups

- `web-router` (03) adds navigation and fallback.
- `web-state` (04) adds shared filters with Pinia.
