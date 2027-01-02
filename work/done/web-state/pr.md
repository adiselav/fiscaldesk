---
task: web-state
artifact: pr
branch: web-state
base: main
updated_commit: none
pr: https://github.com/adiselav/fiscaldesk/pull/4
---

# feat(web-state): share account and year filters with Pinia

## Summary

Future transaction history and annual summary views can share one account and year selection across routes.
Each Vue app keeps its own selection in memory. Reloading restores all accounts and the current local year.

## Changes

- Pin Pinia 4.1.1 in `web/package.json` and its lockfile. Install a fresh instance before Vue Router in `web/src/main.js`.
- Add `useFiltersStore` in `web/src/stores/filters.js`. Use actions because direct writes bypass validation. `setAccountId` preserves nonblank strings exactly and accepts `null` for all accounts. `setYear` accepts integers from 1000 through 9999. Invalid calls leave both fields unchanged without coercion.
- Read the local year at store creation and again on every `reset()`, which also clears the account. This task adds no controls, persistence, requests or API changes.
- Cover 20 rejected inputs, year rollover and independent instances in `web/test/filters.test.js`. Exercise actual startup, reactive reads, navigation, retry and a second boot in `web/test/main.test.js`.

## How to test

```bash
nvm use
npm --prefix api ci --prefer-offline
npm --prefix web ci --prefer-offline
npm --prefix api test
TZ=Europe/Bucharest npm --prefix web test -- --reporter=verbose
npm --prefix api run lint
npm --prefix web run lint
npm --prefix web run build
```

At `6ca1f2d`, all 50 web and 10 API tests passed with no skips. Both lint runs had zero errors and warnings. The Vite build passed. The API has no build script. All eight exploratory checks passed.

1. Run `npm --prefix web run dev` with Express offline. Open `http://localhost:5173/necunoscut/a`. Expect the fallback, retry button and one automatic GET to `/api/health`.
2. In the browser console, access the installed store through Vite. Expect all accounts and the local year initially, then the exact padded ID and 1000 after both rejected calls.

```js
const { useFiltersStore } = await import('/src/stores/filters.js')
const filters = useFiltersStore(document.querySelector('#app').__vue_app__.config.globalProperties.$pinia)
console.log(filters.accountId, filters.year)
filters.setAccountId(' x ')
filters.setYear(1000)
filters.setAccountId(' ')
filters.setYear('2025')
console.log(filters.accountId, filters.year)
```

3. Follow Acasă and Despre, then use Back and Forward. Verify the pair persists without another request. Start `npm --prefix api run dev` separately and click Reîncearcă once. Expect success after one additional request with the same selection.
4. Reload and reacquire the store. Verify fresh defaults and one health request. Set an ID and year 9999, clear the ID with `null` and verify the year remains 9999. Call `reset()` to restore both defaults.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None added. TD-web-foundation-1 and KI-web-foundation-1 remain unchanged. The web install reported deprecated glob 13.0.7 and four moderate vulnerabilities.

## Follow-ups

- `api-read` will validate query filters and account ownership on the server.
- `responsive-lists` will add controls and consume the shared selection.
- `web-auth` will clear private state on identity changes.
