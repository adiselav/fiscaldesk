---
task: web-foundation
artifact: scope
version: 1
status: confirmed
branch: web-foundation
roadmap_item: web-foundation
---

# Scope: Vue frontend foundation

## Goal

Developers can open FiscalDesk in Romanian and verify the existing public Express health check through Vite.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Create a minimal standalone Vue 3 app in web/ with create-vue, JavaScript and Composition API. | With Node 24.24.0 and npm, a clean locked install builds with Vite and the manifest lists only vue as a direct runtime dependency. |
| R2 | Render a Romanian health indicator automatically on page load. | Opening the page on mobile or desktop shows FiscalDesk and a readable pending state while one relative Fetch GET /api/health is outstanding. |
| R3 | Proxy API calls through Vite without backend changes. | A browser GET /api/health on localhost:5173 reaches localhost:3000 as GET /health and returns HTTP 200 with `{"status":"ok"}`, while direct GET /api/health on Express remains 404. |
| R4 | Strip only the first leading /api path segment and preserve queries. | A rewrite check maps /api/api/health?probe=1 to /api/health?probe=1 and leaves /apix/health unchanged. |
| R5 | Distinguish availability from failure in Romanian. | Only HTTP 200 with the expected health JSON shows success, while network errors, other statuses or invalid payloads show a safe error without raw details. |
| R6 | Offer “Reîncearcă” only after failure. | Each click starts one new check, hides the button while pending and restores it only if the check fails again. |
| R7 | Provide repeatable checks. | Non-interactive npm test in web/ passes Vitest render and health, retry and rewrite checks, ESLint passes with --max-warnings 0, and existing API tests remain green. |

## Out of scope

- API edits, Firebase, authentication, business data or CRUD, fiscal logic, deployment and paid services.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Relative Fetch and Vite proxy | Matches D2 and FE-2 | Requires a rewrite check | chosen |
| Direct Express URL | Fewer proxy settings | Bypasses the required browser path and changes origin | rejected |
| Router and Pinia now | Navigation and shared state available | Three runtime dependencies | rejected |
| Minimal Vitest scaffold plus separate ESLint | Avoids bundled Oxlint and auto-fix scripts | Requires a small Vue lint configuration | chosen |

Sources:

- [Roadmap, stage 2](../../docs/ROADMAP.md), [D2](../../docs/ARCHITECTURE.md), [FE-1 and FE-2](../../docs/standards/frontend.md), [TEST-1 and TEST-2](../../docs/standards/testing.md), [API evidence E1 and E4](../done/api-foundation/test-report.md)

- [create-vue 3.20261210.1](https://github.com/vuejs/create-vue/tree/v3.20261210.1), [base](https://raw.githubusercontent.com/vuejs/create-vue/v3.20261210.1/template/base/package.json), [Vitest](https://raw.githubusercontent.com/vuejs/create-vue/v3.20261210.1/template/config/vitest/package.json), [generator](https://raw.githubusercontent.com/vuejs/create-vue/v3.20261210.1/index.ts), [bare cleanup](https://raw.githubusercontent.com/vuejs/create-vue/v3.20261210.1/utils/trimBoilerplate.ts), [lint templates](https://github.com/vuejs/create-vue/tree/v3.20261210.1/template/linting).

## Constraints and assumptions

- Ubuntu WSL, npm 11.21.3, English code and technical docs, Romanian UI. Node 24.24.0 satisfies the template minimum for Node 24 (24.12.0).
- Pin create-vue 3.20261210.1 with --bare --vitest and JavaScript. Both manifests declare the same vue ^3.5.47. Vite ^8.4.2, its Vue and DevTools plugins, Vitest ^5.1.2, jsdom and Vue Test Utils are development tools. Omit DevTools and configure ESLint separately as a dev dependency.
- Verify the actual manifest and retained files before proceeding in development. Commit the npm lockfile. Use Vitest run and ESLint with --max-warnings 0.

## Impact

- Code areas touched: web/package.json, index.html, src/main.js, src/App.vue (including styles), vite.config.js, vitest.config.js and eslint.config.js.
- Blast radius: low, local browser and development proxy only.
- Increment budget: 145–235 lines, 7 files, 1 direct runtime dependency. Count editable scaffold and all retained configuration, including Vitest config. Omit redundant nested .gitignore, jsconfig.json, favicon and editor files. Exclude tests, docs and demonstrably generated files such as the lockfile.
- Count branch additions plus deletions against main. Stop for student decision before exceeding 300 lines, 10 files or 1 runtime dependency. Plan at most 200 lines. One branch and PR.

## Follow-ups

- web-router (03): navigation and fallback.
- web-state (04): shared filters with Pinia.

## Open questions

- None
