---
task: web-router
artifact: scope
version: 1
status: confirmed
branch: web-router
roadmap_item: web-router
---

# Scope: Vue Router navigation

## Goal

Users can move between Romanian pages without reloading FiscalDesk and recover from an unknown URL.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Register Vue Router for Acasă (/) and Despre (/despre). | Links and Back/Forward update the URL and page heading without reloading, and Despre briefly explains in Romanian how FiscalDesk helps track investments and prepare information for ANAF D212 without filing returns or determining final tax obligations. |
| R2 | Support direct access through Vite. | Opening or refreshing each known path on port 5173 renders the matching page at that URL. |
| R3 | Handle unknown non-API paths. | Opening or refreshing /necunoscut/a preserves the URL, shows “Pagina nu a fost găsită” and provides a keyboard-accessible Acasă link that returns to /. |
| R4 | Provide accessible Romanian navigation. | At 360 and 1366 px, links fit without horizontal scrolling, work with Tab and Enter, show focus and identify the current destination visually and via aria-current. |
| R5 | Keep a discreet, accessible Express connection status on every page. | Each app load triggers one automatic relative GET /api/health, navigation retains the visible status region without refetching and only failure offers “Reîncearcă” for a single new attempt. |
| R6 | Preserve the Vite proxy. | GET /api/health reaches Express on 3000 as /health with queries intact and /api/missing returns the API JSON 404 instead of SPA HTML. |
| R7 | Verify routing and regressions. | Vitest checks clicks, content, active links, fallback, recovery and request counts with a fresh real router using memory history per test, all existing web and API tests pass, ESLint reports zero warnings and errors in both packages and Vite builds successfully. |

## Out of scope

- Backend or proxy changes, deployment, Pinia, Firebase, guards, CRUD, fiscal logic, paid services, unrelated upgrades, audit fixes and refactoring.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Explicit routes with HTML5 history | Clean URLs, matches D2 | Hosting needs non-API SPA fallback | chosen |
| Hash history | No server fallback needed | Fragment URLs diverge from planned paths | rejected |
| Memory history | Isolated tests | No browser URL or native history | chosen for isolated tests |

Sources:

- [Router](https://router.vuejs.org/guide/), [history and fallback](https://router.vuejs.org/guide/essentials/history-mode.html), [testing](https://test-utils.vuejs.org/guide/advanced/vue-router.html), [proxy](https://vite.dev/config/server-options.html#server-proxy), [manifest](https://registry.npmjs.org/vue-router/5.7.7), [prior evidence](../done/web-foundation/test-report.md).

## Constraints and assumptions

- Keep explicit routes and navigation links easy to extend for future roadmap pages without introducing extra routing abstractions.
- JavaScript, Vue Composition API, English code and docs. Vue Router 5.7.7 accepts Vue 3.5.48 and optional Vite 8.4.6. Node 24.24.0 meets project and Vite requirements. No Pinia required.
- Keep the generated lockfile versioned. KI-web-foundation-1 and TD-web-foundation-1 remain confined to test tooling.

## Impact

- Code areas touched: web/package.json, main.js, App.vue, route definitions and views, web tests.
- Blast radius: low, local navigation and connection display. Check direct access, refresh, history, keyboard and proxy in a browser.
- Increment budget: Fits, estimated 55–85 production additions plus deletions across 4–5 files against main, one new direct runtime dependency (vue-router), excluding tests, docs and generated lockfile. Plan estimate 100–150 lines. Limits 300 lines, 10 files, 1 dependency and 200 plan lines. One branch and PR.

## Follow-ups

- web-state (04) adds shared filters. Deployment (20) verifies production deep links.

## Open questions

- None
