---
task: web-router
artifact: plan
version: 2
scope_version: 1
answers_critique_round: 0
---

# Plan: Romanian navigation with Vue Router

## Summary

Register explicit Home, About and fallback views in the existing Vue 3 app.
Keep navigation and connection feedback mounted while only the page changes.
Exercise real links with isolated memory history and verify browser history and HTTP behavior through Vite.

## Context

- Confirmed [scope v1](scope.md) at `827154b` and plan v1 at `f0d15f6` are the only changes from main before this revision. Task 03 stays on web-router (GIT-1, GIT-2).
- `web/index.html` already sets Romanian, the viewport and an absolute entry URL. `main.js` mounts App directly.
- `App.vue` owns the card styles, FiscalDesk heading, status ref, mount check, strict response validation and guarded retry.
- Architecture D2 and FE-2 keep the Vite proxy ahead of SPA fallback. Express logs method and status only.
- Existing Vitest/jsdom and Vue Test Utils cover health behavior. The Node-environment proxy suite checks exact rewrites.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `web/package.json` | modify | Declare Vue Router |
| 2 | `web/package-lock.json` | modify | Record npm resolution |
| 3 | `web/src/router.js` | create | Export explicit route records shared by both histories |
| 4 | `web/src/views/HomeView.vue` | create | Move the FiscalDesk heading here |
| 5 | `web/src/views/AboutView.vue` | create | Explain the investment and D212 use case |
| 6 | `web/src/views/NotFoundView.vue` | create | Show the missing page and recovery link |
| 7 | `web/src/main.js` | modify | Install the browser router before mounting |
| 8 | `web/src/App.vue` | modify | Provide persistent navigation, outlet, status and responsive styling |
| 9 | `web/test/App.test.js` | modify | Adapt every mount and add navigation and request-count cases |

## Steps

### Step 1. Wire routes and views (R1–R3, R7)

1. During development use `nvm use` at the WSL repo root, then `npm --prefix web install --save-exact vue-router@5.7.7`.
   Inspect manifest and lock changes for unrelated upgrades. Verify the updated lock with `npm --prefix web ci`.
2. Create three template-only Vue components with one h1 each per the interface below. Use static imports with explicit extensions.
   Keep the route array a named JavaScript export (JS-1, JS-2). Match nested misses without changing the address.

```js
export const routes = [
  { path: '/', component: HomeView },
  { path: '/despre', component: AboutView },
  { path: '/:pathMatch(.*)*', component: NotFoundView },
]
```

3. In main.js use `createRouter({ history: createWebHistory(), routes })` and `createApp(App).use(router).mount('#app')`.
   Keep browser history creation out of the route module. Replace the fixed h1 in App's main with RouterView (FE-1).
4. Adapt the existing test helper as below and add direct initial route and recovery cases alongside the views.
   Check the three initial headings, fallback recovery and retained health cases with npm --prefix web test before adding navigation.

### Step 2. Add navigation and protect connection continuity (R1, R3–R5, R7)

1. Before the outlet add a nav labelled “Navigare principală” with two ordinary RouterLinks. Use another RouterLink in the fallback.
   Rely on exact `aria-current="page"` from RouterLink and style that attribute in nav with bold underline. Neither destination is current on a miss.
2. Keep the existing card and wrapping text. Use flex wrapping and gap for nav, flexible widths, and extend the button's
   contrasting offset `:focus-visible` outline to all links. Keep native Tab order and Enter activation.
3. Below the outlet keep the same visible `role="status"` paragraph and failure-only button, separated with modest spacing and smaller readable text.
   Preserve App's Composition API script, synchronous pending transition, fixed messages and exact HTTP 200/body checks.
   Keep App unkeyed and avoid route watchers and view fetches. Add click, active-link and continuity assertions.
4. Run the combined checks below after the shell and test changes. Keep API URLs exclusively in HTTP requests, outside navigation. Never use RouterLink or router.push for /api paths. Leave Express and Vite untouched.

## Interfaces and data

- Acasă → `/` → “FiscalDesk”. Despre → `/despre` → “Despre FiscalDesk”.
- About copy (JS-2) — “FiscalDesk este în dezvoltare. Vei putea urmări conturile și tranzacțiile de investiții și consulta totalurile anuale pe monede pentru a pregăti datele pentru declarația D212 a ANAF. Aplicația nu depune declarații și nu stabilește obligațiile fiscale finale.”
- Unknown non-API URL → “Pagina nu a fost găsită” and “Acasă” → `/`. Preserve the original URL until the user follows a link.
- Every page shows connection feedback. “Reîncearcă” issues one relative GET /api/health after failure.
- Only new direct dependency is `vue-router` 5.7.7 with locked Vue 3.5.48 and Vite 8.4.6 per scope. No data, API or configuration changes.

## Tests

Use the real route records in App.test.js (TEST-1, TEST-2). Await render in every case, including existing parameterized cases.

```js
async function render(path = '/') {
  vi.stubGlobal('fetch', request)
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  await router.isReady()
  wrapper = mount(App, { global: { plugins: [router] } })
  return router
}
```

Stub responses before rendering. Await link clicks and flushPromises before checking currentRoute.value.fullPath and DOM.
Retain per-test unmount, global restoration and mock reset. Use deferred responses for intermediate states.
Reuse expectState and Promise.withResolvers(). Compare the status element by identity across transitions.
Scope current-link assertions to nav and check aria-current="page" on exactly the matching anchor.

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `web/test/App.test.js` | Start at each known path, verify one matching heading, nav labels and hrefs. Click both ways, check path, About purpose and both limitations, sole current link and a visible success message and one relative health call throughout. | R1, R2, R4, R5, R7 | new |
| T2 | `web/test/App.test.js` | Start at /necunoscut/a, assert unchanged path, exact heading, no current nav link. Click the view's Acasă link outside nav and verify /, heading, active link and one request. | R3–R5, R7 | new |
| T3 | `web/test/App.test.js` | Start on fallback with pending fetch, recover Home, reject, navigate to About. Same status DOM node, one call, retry only on failure. Retry there, navigate while pending, resolve success, two relative calls total and no button. | R3, R5, R7 | new |
| T4 | `web/test/App.test.js` | Retain exact success, network, invalid status/body, private detail suppression, double-click exclusion, repeated failure and recovery assertions. | R5, R7 | existing |
| T5 | `web/test/proxy.test.js` | Fixed ports, prefix boundary, single removal and encoded/repeated query preservation. | R6, R7 | existing |
| T6 | `api/test/app.test.js`, `api/test/server.test.js` | All HTTP, JSON error and startup regressions including health and 404. | R6, R7 | existing |

From the root after dependency setup, use the existing scripts once per unchanged result (R7). Both suites must pass, both linters must report zero errors and warnings, and Vite must build.

```bash
npm --prefix web test
npm --prefix api test
npm --prefix web run lint
npm --prefix api run lint
npm --prefix web run build
```

Manual integration in two WSL terminals after `nvm use` in each. Run `unset PORT && npm --prefix api run dev` and `npm --prefix web run dev`.
Use http://localhost:5173 with browser Network logging preserved. Count requests per document load separately from explicit probes.

- M1 (R1–R3, R5) Open and refresh /, /despre and /necunoscut/a directly. Verify each URL and heading, About text or recovery as applicable, one document and one automatic health GET per load.
- M2 (R1, R3–R5) At 360 and 1366 CSS px check all pages for clipping and horizontal scroll. Tab through links, check visible focus and activate with Enter. Recover Home, visit About, use Back then Forward. Check URL, heading, visual and accessible current state at each stop, persistent status and no new document or health request.
- M3 (R5) Stop Express, reload About, navigate Home after failure and confirm retry persists. Restart Express and activate retry once. Expect one extra GET, no pending button and success retained across navigation.
- M4 (R6) Open both probe URLs in the browser and inspect status, JSON content type and body. Repeat with the commands below. Expect Express GET 200 and GET 404 logs, exact health JSON and NOT_FOUND with “Resursa nu a fost găsită.” even for HTML clients. T5 verifies the rewrite result including the query, which health does not echo.

```bash
curl -i 'http://localhost:5173/api/health?q=%2Fapi&x=1&x=2'
curl -i -H 'Accept: text/html' http://localhost:5173/api/missing
```

- M5 (R3, R6) Open /apix/health in a fresh tab. Expect the missing page at the same address and only the normal health check in Express.
  Compare with /api/missing in M4, which must return JSON without booting Vue or initiating a health check.

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | All seven requirements fit. KI-web-foundation-1 and TD-web-foundation-1 remain unchanged. | — |

## Size

- Count additions plus deletions against main across both steps. Manifest 3, router 12, three views 25 combined, entry 8 and App 42 total about 90/300 production lines in 7/10 files. Separate views keep each page independently editable.
- Step 1 reserves 58 lines in seven production files, including 10 in App. Step 2 adds 32 more in App only.
  The three separate views account for the difference from the preliminary scope estimate. Headroom is 210 lines and three files.
- Runtime dependencies 1/1. Tests, documentation and generated lockfile excluded from production counts. Plan limit 200 lines.
- Check `git diff --numstat main` after staging all production files and count all production paths once. Inspect git diff main -- web/package.json for the single direct addition. Split before exceeding any limit.

## Risks

- Memory history cannot demonstrate native history or server fallback. M1–M2 exercise both. Production hosting stays in task 20.
- Remounting the shell could silently repeat requests. T1–T3 check counts through success, failure and pending navigation.
- A client fallback could mask API errors if API links used routing. Keep relative Fetch and verify the live boundary with M4.
- Keep the 20-task roadmap intact. Shared filters belong to web-state (04). No Pinia, Firebase, authentication, CRUD or audit fixes here.

## Changes since the previous version

- Planning request against confirmed scope v1, with no critique round. Retain the design and clarify the two increments and cumulative budget.
- Strengthen status and current-link assertions and pair the API 404 probe with a similar non-API path to detect prefix mistakes.
