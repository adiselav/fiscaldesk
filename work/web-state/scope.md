---
task: web-state
artifact: scope
version: 1
status: confirmed
branch: web-state
roadmap_item: web-state
---

# Scope: Shared account and year filters

## Goal

Complete the state management part of university stage 2. Future history and annual summary views can share one filter selection within the running Vue app.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Register Pinia alongside Vue Router. | On startup the mounted app provides both plugins and each existing route still renders, including the unknown-path fallback. |
| R2 | Start with all accounts and the current local calendar year. | A fresh store exposes `accountId: null` and an integer `year` matching the browser's local year. |
| R3 | Share both filters in memory. | Changing either filter through one consumer updates another in the same app across navigation without changing the other filter. |
| R4 | Accept stable account IDs and calendar years. | A nonblank string ID is preserved exactly, null clears the account, and integer years from 1000 through 9999 are accepted. |
| R5 | Ignore invalid filter updates. | Blank or non-string IDs other than null and non-integer or out-of-range years leave both selections unchanged without coercion. |
| R6 | Reset both filters together. | Reset restores all accounts and the local year at reset time, including after a year boundary. |
| R7 | Isolate Pinia instances. | Changing or resetting one of two populated instances leaves the other intact and a full reload starts fresh. |
| R8 | Preserve the connection check. | Only one automatic relative GET to `/api/health` occurs per load, navigation and filter changes send no requests, and manual retry still works. |

## Out of scope

- Filter UI, new routes, URL or browser storage persistence, lists, results, new requests and proxy changes.
- Backend, Firebase, authentication, CRUD, fiscal calculations, unrelated upgrades and debt fixes.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Pinia | Meets stage 2 and supports per-app isolation | One direct dependency | chosen |
| Vue reactive singleton | No added package | Shared across apps and misses stage 2 | rejected |
| Vuex | Centralized state | Maintenance mode and misses stage 2 | rejected |

Sources:

- [Assignment](https://mihai-gheorghe.gitbook.io/tic/evaluation/individual-assignment) · [Workflow](https://mihai-gheorghe.gitbook.io/pwcc-suport-seminar/dezvoltare-cu-coding-agents)
- [npm metadata](https://registry.npmjs.org/pinia/4.1.1) · [State](https://pinia.vuejs.org/core-concepts/state.html) · [Isolation](https://pinia.vuejs.org/cookbook/testing.html) · [Vue alternatives](https://vuejs.org/guide/scaling-up/state-management.html)

## Constraints and assumptions

- JavaScript, Composition API, Romanian UI, FE-1/FE-2 and TEST-1/TEST-2. Keep existing tests passing and verify filter behavior with Vitest.
- Node 24.24.0, Vue Router 5.7.7 and Vite 8.4.6 stay unchanged. Pinia 4.1.1 accepts locked Vue 3.5.48 (^3.5.11) and @vue/devtools-api 8.2.1 (^8.2.1). TypeScript is optional. Metadata check only.

## Impact

- Code areas touched: web manifest, generated lockfile, app startup, filter store and tests.
- Blast radius: low, limited to plugin registration and in-memory state.
- Increment budget: estimated 45–95 changed production lines in 3–5 files and one direct runtime dependency (Pinia), within 300 lines and 10 files. Subsequent plan limited to 200 lines.

## Follow-ups

- api-read (06) validates query filters and ownership. responsive-lists (07) adds controls and consumes the selection. web-auth (10) handles identity changes.

## Open questions

- None
