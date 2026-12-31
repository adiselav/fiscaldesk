---
task: web-router
artifact: pr
branch: web-router
base: main
updated_commit: none
pr: https://github.com/adiselav/fiscaldesk/pull/3
---

# feat(web-router): add accessible Romanian navigation with Vue Router

## Summary

Users can move between Acasă and Despre without reloading FiscalDesk and return home from unknown URLs.
The Express connection status stays visible across pages without another automatic request.

## Changes

- Pin `vue-router` 5.7.7 in `web/package.json` and update the lockfile. Install HTML5 history in `web/src/main.js` using the routes in `web/src/router.js`.
- Add three views under `web/src/views/`. Home retains the FiscalDesk heading. About explains planned investment tracking and annual currency totals for ANAF D212 preparation, excluding filing and final tax determination. The fallback keeps the original address and offers an Acasă link.
- Keep labelled navigation and the live status outside RouterView in `web/src/App.vue`. Links wrap, show keyboard focus and mark the current page with bold underline and `aria-current="page"`. The fallback marks neither destination.
- Preserve one relative `GET /api/health` per app load and one request per explicit retry after failure. Express and the Vite proxy are unchanged.
- Exercise real links with fresh memory history per mount in `web/test/App.test.js`, including recovery, request counts and status continuity.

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

In separate WSL terminals after `nvm use`, run `unset PORT && npm --prefix api run dev` and `npm --prefix web run dev`.

1. Open and refresh `/`, `/despre` and `/necunoscut/a` on http://localhost:5173. Check each heading, retained URL and one health request per load.
2. At 360 and 1366 CSS px, use Tab and Enter to recover from the missing page and visit Despre. Go Back twice and Forward twice. Check visible focus, current links, no horizontal overflow and no further document or health requests.
3. Stop Express, reload Despre and navigate home. Confirm failure persists. Restart Express and select Reîncearcă once. Expect one extra request, no retry button while pending and persistent success.
4. Verify `/api/health?q=%2Fapi&x=1&x=2` returns JSON 200 and `/api/missing` returns JSON 404 even with HTML Accept. The proxy tests verify one prefix removal and query preservation. Check that `/apix/health` renders the Vue fallback.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1, plan v2 | approved |
| Code review | `review.md`, round 1, `c901df6` | approved |
| Tests | `test-report.md`, round 1 on `ddee5dd` and round 2 on `9f11109` | pass in both rounds |

Scope v1 confirmed. All seven requirements passed. Round 2 recorded 25/25 web and 10/10 API tests, zero lint errors or warnings in either package, a successful Vite build and passing Chromium checks. The API has no build script.

Round 1 is preserved in `9f11109` and round 2 in `4a6ca70`. The second report describes a requested independent run. Repeating passing checks with only a report change deviated from AGENTS.md rule 8. Both rounds covered the same reviewed code. GitOps ran no tests.

Production changes total 62/300 lines (+59, -3) across 7/10 files with 1/1 new direct runtime dependency. The plan uses 159/200 lines.

## Tech debt

- No new debt or placeholders. KI-web-foundation-1 and TD-web-foundation-1 remain open. Web installation reported deprecated glob 13.0.7 and four moderate vulnerabilities in existing test tooling. No audit fixes were applied.

## Follow-ups

- web-state (04) adds shared filters.
- Deployment (20) verifies production deep links and SPA fallback outside the API boundary.
