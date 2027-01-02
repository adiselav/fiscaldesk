---
task: web-state
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: web-state

## Increment 1: Register the dependency and plugin

- Commit: `1287ca0` feat(web-state): install Pinia before Vue Router
- Changes:
  - `web/package.json` pins Pinia 4.1.1.
  - `web/package-lock.json` adds the direct dependency and its single new package entry.
  - `web/src/main.js` installs a fresh Pinia before the router on the same app.
- Decisions: Restored the original development dependency order after npm sorted it.
- Tests: T9 and T10 passed all 25 existing cases. The entry test follows in step 3.
- Review focus: Plugin order, unchanged history and single mount.
- Deviation from the plan: None.

## Increment 2: Define state and its update contract

- Commit: `6aa2c8b` feat(web-state): share validated account and year filters per app
- Changes:
  - `web/src/stores/filters.js` defines two instance-local refs and three synchronous actions.
  - `web/test/filters.test.js` creates and disposes explicit instances and limits clock mocking to Date.
- Decisions: Kept store test isolation with the store cases so they run independently at this commit.
- Tests: T2 checks creation across midnight. T3 checks exact IDs, clearing and inclusive years. T4 checks 20 rejected inputs against populated pairs. T5 repeats reset after rollover. T6 checks isolation in both directions.
- Review focus: Trimming only detects blanks. Use actions for writes because direct assignments bypass validation.
- Deviation from the plan: Implemented the store test setup from step 3 alongside T2–T6 to verify step 2 before committing. No change to behavior.

## Increment 3: Keep the test environments independent

- Commit: `543e32b` test(web-state): verify startup, reactive navigation and reload isolation
- Changes: `web/test/main.test.js` starts the actual entry twice in jsdom, with separate apps and one Fetch log.
- Decisions: Select 2025 unless already selected, then 2024, as suggested in critique round 1. Keep the failed health check visible through navigation and filter updates.
- Tests: T1 checks both plugins and three headings. T7 observes a computed reader before writes and through navigation, clear and reset. T8 checks one request per boot, one successful manual retry and fresh defaults. T9 and T10 remain unchanged.
- Review focus: Inspect plugin registration before store lookup, exact paths, request arguments and cleanup of history listeners, Pinia, DOM and mocks.
- Deviation from the plan: The initial test run failed because the native ESM createApp export is non-configurable. A per-boot vi.doMock exposes a vi.fn wrapper calling the real createApp and retains all other Vue exports. Only the test harness changed.

## Commands

| Command | Result |
| --- | --- |
| `nvm use` | Node 24.24.0, npm 11.21.3 in Ubuntu WSL |
| `npm --prefix web install --save-exact pinia@4.1.1` | Added only Pinia after correcting shell input escaping |
| `npm --prefix web ci` | Passed. npm reported deprecated glob 13.0.7 and four moderate vulnerabilities. No audit fixes applied. |
| `TZ=Europe/Bucharest npm --prefix web test` | 25 passed in step 1, 49 in step 2 and 50 in step 3 after the ESM fix. Final failures 0 |
| `npm --prefix web run lint` | Zero errors and warnings at each increment |
| `npm --prefix web run build` | Vite 8.4.6 succeeded at each increment |
| `npm --prefix api test` | 10 passed, 0 failed |
| `npm --prefix api run lint` | Zero errors and warnings. No API build script |
| `git diff --check main` | No whitespace errors |
| `git diff --numstat main` | Production changes total 31 additions and one deletion in three files. One new runtime dependency |

## Notes for testing

- Run Vitest with the timezone above to distinguish local midnight from UTC. The startup test uses synthetic IDs and stubbed Fetch. No filter controls or persistence are included.
- The API regression checks ran once because the API stayed unchanged. Routing, connection handling and proxy code also remain unchanged.
