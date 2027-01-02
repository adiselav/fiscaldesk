---
task: web-state
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Shared account and year filters

## Summary

Install one Pinia per Vue app and keep account and year selections in memory across route changes.
Expose synchronous actions for validated updates and a reset that reads the local clock again.
Verify startup, reactive consumers, independent instances and the existing network contract in Vitest.

## Context

- `work/web-state/scope.md` v1 is confirmed. Keep the work on `web-state` with its matching evidence directory (GIT-1, GIT-2).
- `docs/ARCHITECTURE.md` D9 anticipates shared filters. Only stable account IDs and calendar years belong here. No results or query logic.
- `web/src/main.js` installs the HTML5 router. Keep `router.js`, all three route records and the views intact (D14, FE-1).
- `App.vue` owns the connection ref, mount check, retry and persistent status outside RouterView. Preserve that boundary and Vite's single prefix rewrite (D2, FE-2).
- `App.test.js` already exercises navigation with memory history, response validation and retry. Its direct mount bypasses the entry point.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `web/package.json` | modify | Pin the sole new direct runtime dependency. |
| 2 | `web/package-lock.json` | modify | Record npm's resolved dependency graph. |
| 3 | `web/src/main.js` | modify | Install Pinia before the router and mount once. |
| 4 | `web/src/stores/filters.js` | create | Define the per-instance filter store and actions. |
| 5 | `web/test/filters.test.js` | create | Exercise values, clock boundaries, invalid inputs and isolation. |
| 6 | `web/test/main.test.js` | create | Exercise actual startup, reactive sharing, navigation and fresh loads. |

## Steps

### Step 1. Register the dependency and plugin (R1, R7)

During development, select Node 24.24.0 with `nvm use` at the repository root in Ubuntu WSL.
Run `npm --prefix web install --save-exact pinia@4.1.1`, inspect both package diffs, then verify reproducibility with `npm --prefix web ci`.
Keep Vue 3.5.48, Vue Router 5.7.7, Vite 8.4.6 and @vue/devtools-api 8.2.1 locked. Resolve unexpected churn before proceeding.
Leave scripts and lint settings intact. Add no TypeScript, testing plugin or unrelated audit fixes.

In `main.js`, import `createPinia` and insert `.use(createPinia())` between `createApp(App)` and `.use(router)`.
Keep the existing history, routes and `#app` target. No eager store lookup, per-route initialization or production test hooks.

### Step 2. Define state and its update contract (R2–R7)

Use a named `useFiltersStore` export from `defineStore('filters', ...)` with a setup function (FE-1, JS-1, JS-2).
Keep both refs inside setup. Return them and the three actions. Share only the definition and a clock reader at module scope.
Read the browser's local year on first store use and again on each reset. Never cache the year at import or derive it from UTC.

Critical validation and reset logic inside setup, with `localYear` defined as `() => new Date().getFullYear()`:

```js
const accountId = ref(null)
const year = ref(localYear())

function setAccountId(value) {
  if (value === null || (typeof value === 'string' && value.trim().length > 0)) {
    accountId.value = value
  }
}

function setYear(value) {
  if (Number.isInteger(value) && value >= 1000 && value <= 9999) {
    year.value = value
  }
}

function reset() {
  accountId.value = null
  year.value = localYear()
}
```

Use actions for all writes. Trimming tests blankness only. Invalid inputs return silently with neither field changed.
Read reactive properties directly or use `storeToRefs` for destructuring. No persistence, URL synchronization, watchers, requests or new UI.

### Step 3. Keep the test environments independent (TEST-1, TEST-2)

- In store tests pass a fresh `createPinia()` explicitly to each store lookup, reusing it only within the intended app.
  Use Vitest fake timers limited to Date and local numeric Date constructors. Restore real timers after each case.
  Dispose created instances and clear active Pinia after each test. Never depend on test order.
- In a single jsdom startup test combining T1, T7 and T8, create an empty `#app`, set history to `/`, stub Fetch before importing `main.js` dynamically and use the real plugins.
  Spy on Vue's `createApp` without replacing its implementation. Capture the returned app from the spy result.
  Inspect `app.config.globalProperties.$pinia` and `$router`, await router readiness and flush promises. Assert rendered headings in the mount target.
- Obtain the writer and reader independently using the installed Pinia. Create a Vue computed pair over the reader's `storeToRefs`.
  Evaluate it before the first write and after each action and navigation to catch stale snapshots. Reacquire the store at each destination too.
- To simulate reload, unmount the populated app, destroy its web history listeners, dispose Pinia and clear active Pinia.
  Reset Vitest modules and dynamically import Vue, Pinia and the entry from the same fresh module graph for the second boot.
  Keep the same origin and path and retain the Fetch log. Restore spies before re-spying.
  Use teardown even on failure to clean up both boots, globals, DOM, URL/history state and mocks.

## Interfaces and data

- `useFiltersStore(pinia?)` exposes `accountId: string | null` and `year: number`. Null means all accounts.
- `setAccountId(value)`, `setYear(value)` and `reset()` return no value. Reset updates both fields synchronously in one action.
- One runtime addition, `pinia@4.1.1`. No configuration, HTTP, storage, schema or Romanian interface changes.
  Client validation checks shape only. Ownership stays with Express (SEC-1). No Firebase or credentials (SEC-2).

## Tests

Paths below are relative to `web/test/`. Use synthetic IDs and the real store throughout.

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `main.test.js` | Actual entry installs both plugins. Verify mounted FiscalDesk, Despre FiscalDesk and Pagina nu a fost găsită on their respective paths. | R1 | new |
| T2 | `filters.test.js` | Import before setting the clock. At local Dec 31 2030 23:59 expect null and the exact integer local year. Create another store after midnight and expect the new year. | R2, R7 | new |
| T3 | `filters.test.js` | Set a padded nonblank ID exactly, accept 1000, an interior year and 9999, then clear with null. Assert both values after each step. | R3, R4 | new |
| T4 | `filters.test.js` | Seed both fields per row. Reject empty, spaces, tabs/newlines, number, boolean, undefined, object and array IDs. Reject 999, 10000, fraction, numeric string, NaN, infinities, null, undefined, boolean, array and object years. Assert no throw and both original values each time. | R5 | new |
| T5 | `filters.test.js` | Populate before local midnight on Dec 31, advance to Jan 1, reset the same store and expect null and the new local year. Repeat reset. | R6 | new |
| T6 | `filters.test.js` | Populate A and B differently. Change each field and reset A while checking B after every action, then change B and verify A. | R7 | new |
| T7 | `main.test.js` | Observe defaults, change ID then year independently, navigate through `/despre`, `/necunoscut/a` and home, checking both values and exact fullPath. Verify reactive clear and reset, then repopulate before reload. | R3, R4, R6 | new |
| T8 | `main.test.js` | Fail first health check. Valid, invalid and reset actions and navigation preserve failure and one call. Click Reîncearcă once, resolve exact success, verify selection and two calls. Fresh boot restores defaults and adds one call. Every call has only `/api/health` as argument (default GET). | R7, R8 | new |
| T9 | `App.test.js` | Retain direct paths, links, fallback recovery, active state, persistent status, exact health responses, safe failures, pending and duplicate retry suppression. | R1, R8 | existing |
| T10 | `proxy.test.js` | Preserve strict port, Express target, prefix boundaries, query and single rewrite. | R8 | existing |

Run the following once during development after changes. Use Bucharest time so local Jan 1 differs from UTC in the boundary test.

```bash
TZ=Europe/Bucharest npm --prefix web test
npm --prefix web run lint
npm --prefix web run build
npm --prefix api test
npm --prefix api run lint
git diff --check main
git diff --numstat main
```

Expect all Vitest and node:test cases green, zero lint errors or warnings, successful Vite build and no whitespace errors.
Check actual file and line counts including additions staged for commit. No API build script exists.
Review the diff for unchanged routing, health handling, proxy and API, no browser storage or URL writes in production and no generated output beyond the lockfile.

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | All eight requirements are covered without stubs or deferred implementation. | N/A |

Leave TD-web-foundation-1 and KI-web-foundation-1 untouched. Query authorization (api-read), controls (responsive-lists) and identity cleanup (web-auth) remain separate roadmap work.

## Size

- About 40–60 changed production lines in three files including the manifest. Tests, documentation and generated lockfile are excluded.
- One direct runtime dependency. Fits the task limits of 300 lines, 10 files and one dependency. Frontend only.

## Risks

- Direct Pinia assignment bypasses the action guards. Keep consumers on the documented actions and review writes.
- An active test instance could mask missing plugin registration. Assert the real mounted app's plugins before any store lookup.
- A UTC-only test environment can conceal year drift. Keep the explicit timezone and fixed local boundary in T2 and T5.
