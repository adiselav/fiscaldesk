---
task: web-foundation
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Vue frontend foundation

## Summary

Create a standalone JavaScript Vue 3 client that checks FiscalDesk availability on mount.
Use relative Fetch through Vite to reach the existing public Express endpoint.
Show Romanian feedback on mobile and desktop and allow manual retry after failure.
Keep the change in web/ with one runtime dependency and a reproducible npm install.

## Context

- Confirmed scope v1 (bd305f3) is the only branch change from main. No prior plan, critique, web package, recorded debt or known issue.
- api/src/server.js defaults to port 3000. api/src/app.js serves GET /health and logs method and status only. Reuse this contract unchanged.
- Architecture D2 and FE-2 require same-origin calls. Existing API tests cover both direct paths but cannot exercise Vite.
- Stay on web-foundation (GIT-1, GIT-2). Keep API, project documents, Firebase, business features and deployment outside this change (SEC-2).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | web/package.json | create | Private ESM package, scripts and dependencies (32 lines) |
| 2 | web/index.html | create | Romanian document, viewport, title and mount point (13) |
| 3 | web/src/main.js | create | Mount App once (5) |
| 4 | web/src/App.vue | create | Local check, accessible feedback, retry and responsive CSS (80) |
| 5 | web/vite.config.js | create | Vue plugin and development proxy (20) |
| 6 | web/vitest.config.js | create | Vue component tests in jsdom (12) |
| 7 | web/eslint.config.js | create | Flat JS and Vue rules (23) |
| 8 | web/package-lock.json | create | Generated npm dependency graph |
| 9 | web/test/App.test.js | create | Component and Fetch behavior |
| 10 | web/test/proxy.test.js | create | Actual proxy matcher and rewrite |

## Steps

### Step 1. Scaffold and audit the package (R1, R7)

1. In development only, run `nvm use` at the repository root in Ubuntu WSL. Verify Node 24.24.0, npm 11.21.3 and an absent web/ before generation.
2. Run `npm create vue@3.20261210.1 web -- --bare --vitest` using the official generator pinned in scope. Choose JavaScript, Vitest only, no optional tooling or automatic install. Decline Git initialization if offered.
3. Inspect the output and manifest before installing. Keep only the listed scaffold files. Omit demo content, sample tests, generated README, favicon, nested .gitignore, jsconfig.json, editor files and unused imports. Root ignores already cover builds and dependencies.
4. Remove DevTools from dependencies and plugins. Keep Vue as the sole entry under dependencies. Reconcile scripts and development tools below, then run `npm --prefix web install` to generate the lockfile. Inspect the root lock entry and commit the lockfile with the manifest.
5. Check every retained path against the table before continuing. Resolve unexpected scaffold extras within scope or stop for a student decision if the approved constraints cannot hold.

### Step 2. Configure development and checks (R1, R3, R4, R7)

Use JavaScript ESM and explicit local extensions (JS-1). Keep only the Vue plugin and server settings in Vite. Use port 5173 with strictPort so a conflict is visible.
Use the same segment boundary for proxy selection and rewriting (FE-2). Match once at the start, preserving the original query bytes and a root slash for a bare prefix.

```js
const prefix = /^\/api(?=\/|\?|$)/
const proxy = {
  [prefix.source]: {
    target: 'http://localhost:3000',
    rewrite(path) {
      const rest = path.replace(prefix, '')
      return rest.startsWith('/') ? rest : '/' + rest
    }
  }
}
```

- Attach proxy to server.proxy. Keep the target out of browser code. No aliases, CORS changes or API edits.
- In vitest.config.js use the Vue plugin and jsdom environment with explicit Vitest imports. Run the proxy test in Node and import the actual Vite config directly.
- In eslint.config.js ignore dist and coverage globally. Apply @eslint/js recommended rules to JS and Vue, then eslint-plugin-vue flat/essential for SFC parsing. Use globalThis.fetch and explicit imports to avoid ambient test globals. Lint tests and configs too.

### Step 3. Render and verify availability (R2, R5, R6)

Set lang="ro", UTF-8, responsive viewport and title FiscalDesk. Mount App on #app. Use JavaScript script setup with local ref state and onMounted (FE-1). Keep identifiers in English and display strings in Romanian (JS-2).
Initialize the view to pending. Call the check once on mount. Guard retry synchronously by allowing the click handler to start a check only from failure. Set pending before the first await.

```js
state.value = 'pending'
try {
  const response = await globalThis.fetch('/api/health')
  const body = response.ok && response.status === 200 ? await response.json() : null
  state.value = body?.status === 'ok' && Object.keys(body).length === 1
    ? 'success' : 'failure'
} catch {
  state.value = 'failure'
}
```

Use a main landmark, FiscalDesk heading and persistent role="status" region. Render the native type="button" only on failure. Use fluid width, bounded content, wrapping text, padding, visible focus and readable contrast in App.vue. Never render or log raw responses or exceptions. No polling.

### Step 4. Verify the complete change (R1–R7)

Add the tests below using Vue Test Utils, deferred Fetch promises and flushPromises. Unmount and restore global stubs after each case. Run the locked checks, live checks and final budget audit.

## Interfaces and data

- Browser GET /api/health (Fetch default GET) → Vite → Express GET /health. Only HTTP 200 with exactly `{"status":"ok"}` succeeds. No credentials, persistent data or new API surface required.
- Pending “Se verifică conexiunea…” → success “Conexiunea funcționează.” or failure “Conexiunea nu a putut fi verificată.” with “Reîncearcă”. Retry reuses the same request and transitions.
- Scripts map dev to `vite`, build to `vite build`, test to `vitest run` and lint to `eslint . --max-warnings 0` without auto-fix.
- Runtime vue ^3.5.47 only. Development tools vite ^8.4.2, vitest ^5.1.2 and the pinned generator's JavaScript/Vitest ranges for @vitejs/plugin-vue, jsdom and @vue/test-utils. Verify those ranges in the actual scaffold.
- Use eslint ^10.17.0 as in api/, @eslint/js 10.x and eslint-plugin-vue 10.x with compatible peers. Verify compatibility before locking and retain exact resolutions in package-lock.json.

## Tests

Use isolated fixtures for Vitest and rerun both existing node:test files (TEST-1, TEST-2).

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | web/test/App.test.js | Mount, title heading, pending text, no button, exactly one relative GET without interaction, resolve exact 200 JSON and assert success without retry | R2, R5, R7 | new |
| T2 | web/test/App.test.js | Reject Fetch, 201 with valid body, 204, 404, 500, malformed JSON, null, array, missing, wrong or extra fields. Assert fixed failure, retry and no leaked marker | R5, R6, R7 | new |
| T3 | web/test/App.test.js | Fail, click twice before DOM update, assert only one additional request and pending without button. Fail again, retry once, succeed and verify three total calls and no button | R6, R7 | new |
| T4 | web/test/proxy.test.js | Check target and matcher. Rewrite /api/health to /health and /api/api/health?probe=1 to /api/health?probe=1. Exclude /apix/health and /other/api/health and leave both unchanged | R3, R4, R7 | new |
| T5 | api/test/app.test.js, api/test/server.test.js | Entire API suite including direct health 200, prefixed 404 and default port | R3, R7 | existing |
| T6 | web/package.json, web/package-lock.json | Locked clean install, runtime keys, lint, non-interactive tests and build | R1, R7 | new manual |
| T7 | web/index.html, web/src/App.vue, web/vite.config.js | Real browser, proxy and API outage recovery below | R2–R6 | new manual |

Commands from the repository root after implementation, with nvm use in each terminal:

1. Run `npm --prefix web ci` and `npm --prefix web pkg get dependencies`. Expect a clean install and only vue at the scoped range. Compare with lockfile packages[""].dependencies.
2. Run `npm --prefix web test`, `npm --prefix web run lint` and `npm --prefix web run build`. Expect one passing run, zero warnings/errors and web/dist output with no tracked build files.
3. On fresh checkout run `npm --prefix api ci`. Run `npm --prefix api test` and `npm --prefix api run lint`. Expect all tests passing and zero warnings/errors.
4. With PORT unset run `npm --prefix api run dev` and `npm --prefix web run dev` separately. Compare `curl -i http://localhost:5173/api/health` (200, exact health JSON) with `curl -i http://localhost:3000/api/health` (404, NOT_FOUND).
5. Open http://localhost:5173 on desktop and at 360 px width with network throttling. Verify readable pending then success, no horizontal overflow, one GET /api/health per load in Network and matching GET 200 in Express.
6. Stop Express, reload and verify safe failure. Retry while Express is down, then restart Express and retry. Check one request per attempt, pending hides the button, failure restores it and success removes it. Stop both servers.

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | All seven requirements fit. No stubs or debt needed | N/A |

Navigation belongs to web-router (03) and shared filters to web-state (04). Add neither Vue Router nor Pinia here.

## Size

- Production estimate 185 changed lines across 7 files (rows 1–7), including editable scaffold, manifest and all three configs. Allow up to the scoped estimate of 235 lines.
- Exclude only tests, documentation and demonstrably generated files here (npm lockfile). Vue uses 1 of 1 new direct runtime dependencies. Development tools are excluded from that count.
- Fits 300 lines and 10 files with 115 lines and 3 files spare at the central estimate. Plan limit 200 lines.
- After explicitly staging intended files, inspect `git diff --cached --numstat main` for the whole task. Sum additions plus deletions and count production paths. Check `git status --short` for omissions. Stop before exceeding any limit and consult the student.

## Risks

- Generator drift or peer conflicts could break clean installs. Compare the pinned output with scope and verify npm ci without peer overrides.
- A mocked response cannot prove routing. Pair the real config test with T7 and the direct 404 control.
- Fast responses can hide pending and repeated clicks can overlap. Use controlled promises in T1 and T3 and the synchronous retry guard.
