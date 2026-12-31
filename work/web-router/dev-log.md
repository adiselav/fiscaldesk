---
task: web-router
artifact: dev-log
plan_version: 2
round: 1                 # +1 for each fix round after a review or a test report
status: done      # in-progress | done
---

# Development log: web-router

## Increment 1: Wire routes and views

- Commit: `56714de` feat(web-router): register home, about and fallback views
- Changes:
  - `web/package.json` pins vue-router 5.7.7 and preserves the previous package order.
  - `web/package-lock.json` records the resolution without upgrading or removing existing packages.
  - `web/src/router.js` exports three static records with the nested catch-all last.
  - `web/src/main.js` installs the HTML5 history router before mount.
  - `web/src/App.vue` replaces the fixed heading with RouterView.
  - `web/src/views/HomeView.vue` owns the original heading.
  - `web/src/views/AboutView.vue` describes planned investment tracking, D212 preparation and limitations.
  - `web/src/views/NotFoundView.vue` provides the recovery link.
  - `web/test/App.test.js` awaits an isolated memory router for every mount.
- Decisions: Separate the limitations into their own paragraph for readability.
- Tests: T1 checks direct headings and paths. T2 checks nested misses and recovery. T4 retains strict health and retry cases. T5 and T6 cover proxy and API regressions.
- Review focus: History selection at entry and retained fallback URL. 35 production lines across seven files.
- Deviation from the plan: None.

## Increment 2: Add navigation and protect connection continuity

- Commit: `4370b4e` feat(web-router): add accessible navigation and preserve connection feedback
- Changes:
  - `web/src/App.vue` adds labelled links, wrapping layout, bold underline for the current page, focus outlines and a smaller status below a divider.
  - `web/test/App.test.js` covers navigation and state continuity with real links.
- Decisions: Style the exact current attribute directly. Keep the existing status node and script outside the outlet.
- Tests: T1 checks labels, destinations, clicks both ways, About content and one successful request. T2 checks no current destination on a miss and Home selection after recovery. T3 follows the same status node from pending through failure, retry and success across routes.
- Review focus: No remount or additional automatic request on navigation, including during pending retry. The API prefix remains outside client links.
- Deviation from the plan: None. Included the optional history traversal from critique round 1.

## Commands

| Command | Result |
| --- | --- |
| `nvm use` | Node 24.24.0, npm 11.21.3 in Ubuntu WSL |
| `npm --prefix web install --save-exact vue-router@5.7.7` and `npm --prefix web ci` | Passed. Vue 3.5.48 and Vite 8.4.6 retained. npm reported deprecated glob 13.0.7 and four moderate vulnerabilities. No audit fixes applied. |
| `npm --prefix web test` | Step 1 passed 24/24. Step 2 passed 25/25 including eight proxy cases (T5). |
| `npm --prefix web run lint` and `npm --prefix web run build` | Both steps passed with zero lint errors or warnings and successful Vite builds. |
| `npm --prefix api test` and `npm --prefix api run lint` | T6 passed 10/10, zero lint errors or warnings. Run once in step 1 because the API stayed unchanged. No API build script. |
| `git diff --numstat main` | 59 additions and 3 deletions across 7 production files. Excluded tests, documentation and generated lockfile. One new direct runtime dependency. |

## Notes for testing

Used separate WSL terminals with nvm use, `unset PORT && npm --prefix api run dev` and `npm --prefix web run dev`. Playwright drove headless Chromium 148.0.7778.96 at http://localhost:5173 with request logging. Both temporary servers stopped after verification.

- M1 (R1–R3, R5) Direct entry and refresh on /, /despre and /necunoscut/a each produced the correct URL, heading, content, one document and one health GET. Express logged 304 on cache revalidation and the browser showed success.
- M2 (R1, R3–R5) At 360 and 1366 CSS px all pages fit horizontally. Tab exposed focus outlines and Enter activated recovery and About. Back twice returned through Home to the original missing path. Forward twice restored Home and About. Headings, bold underline and aria-current matched each stop. The same status node remained with no new document or health request.
- M3 (R5) Stopping Express and reloading About produced the expected proxy connection refusal. Failure and retry persisted on Home. After restart, briefly holding the retry in Chromium exposed pending without a button. Releasing it delivered one additional GET and success persisted on About.
- M4 (R6) Browser and curl returned application/json for /api/health?q=%2Fapi&x=1&x=2 (200, `{"status":"ok"}`) and /api/missing (404, NOT_FOUND, “Resursa nu a fost găsită.”), including HTML Accept on the miss. Express logged both pairs. No Vue mount or automatic health request on these documents. T5 verifies the exact query rewrite.
- M5 (R3, R6) A fresh tab retained /apix/health with the missing heading and only the normal health request to Express.
