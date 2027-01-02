# Architecture

## Overview

The Vue 3 client checks the public Express endpoint through Vite during development. The API supports isolated Firestore emulator operations. Live persistence, identity and investment features are planned. A Romanian investor will record transactions against accounts and inspect annual totals. The dashboard will organize records for later D212 preparation. It will make no tax determination.

## Components

| Component | Location | Responsibility |
| --- | --- | --- |
| Browser | [main.js](../web/src/main.js), [App.vue](../web/src/App.vue) | Install `vue-router@5.7.7` before mounting Vue 3. Keep navigation and live connection feedback outside RouterView so they persist across pages (web-router) |
| Shared filters | [main.js](../web/src/main.js), [filters.js](../web/src/stores/filters.js) | Install a fresh `pinia@4.1.1` before Vue Router so each app has its own reactive selection (web-state) |
| Routes | [router.js](../web/src/router.js), [views](../web/src/views/) | Match `/`, `/despre` and a final catch-all to HomeView, AboutView and NotFoundView respectively (web-router) |
| Development proxy | [vite.config.js](../web/vite.config.js) | Keep browser requests on the Vite origin and forward API traffic to Express (web-foundation) |
| API startup | [server.js](../api/src/server.js) | Validate PORT and start the listener only on direct execution or explicit startup so imports open no sockets (api-foundation) |
| HTTP API | [app.js](../api/src/app.js) | Create an Express 5 app with an injectable router and logger for isolated HTTP tests (api-foundation) |
| Storage | [firestore.js](../api/src/firestore.js) | Load Firebase Admin 14.7.0 and Firestore 9.4.1 on demand so public startup needs no database (firestore-access) |
| Local database | [firebase.json](../firebase.json), [firestore.rules](../firestore.rules) | Restrict the emulator to loopback and deny direct client access recursively with rules v2 to isolate synthetic data (firestore-access) |
| Identity | Firebase Authentication | Email/password registration, sign-in, sign-out and ID tokens |

## Data model

The health check stores no data (api-foundation). Public navigation adds no stored records (web-router). The emulator tests remove their synthetic documents and introduce no domain schema (firestore-access). The following model is planned.

Each path ends in a Firestore document ID. The API returns that ID as `id`. It never accepts a client-selected owner, creation time or account name snapshot. Both collections use server timestamps for `createdAt` and immutable `userId` from the verified token.

| Entity | Fields beyond id, userId and createdAt | Stored in |
| --- | --- | --- |
| Account | name, type, country, currency, optional description | `accounts/{id}` |
| Transaction | accountId, accountName, assetType, optional symbol, type, amount, currency, taxWithheld, fees, date, optional notes | `transactions/{id}` |

- Account type identifies a broker, bank, crypto platform, government securities account or crypto wallet. Country identifies the account provider's country where known, not the income source or tax residence. Allow unknown for a self-managed wallet.
- Asset types are stocks, ETFs, cryptocurrencies, corporate bonds, government securities and bank deposits. Operations are buy, sell, dividend, interest and coupon. A deposit need not have a ticker.
- One user owns many accounts. One account has many transactions. An account's currency is a form default. Each operation records its own currency, unchanged if that default changes.
- The API copies the owned account's name into each new transaction. Renaming changes the account and filter label only. History displays the saved label, filters use the stable ID. A deliberate reassignment must verify both accounts and refresh the snapshot. Other edits preserve it.
- Read the parent inside the same Firestore transaction as a child create or reassignment. For account deletion read the owned parent and check for at least one linked transaction before deleting, all in one atomic operation. A concurrent child creation must retry or fail if the parent disappears. Test both commit orders. On conflict return 409 and show “Pentru a șterge contul, mută sau șterge mai întâi tranzacțiile asociate.”

### Money and annual totals

1. Enter a positive gross amount and separate, nonnegative fees and withholding in the same currency. Zero means explicitly none. Reject negative amounts, overprecision, missing currency and invalid dates. Do not silently round. Confirm gross figures against the statement before entry.
2. Start with an explicit currency list, proposed RON, EUR and USD at two decimal places. Parse decimal input as digits into integer minor units. For example, 12.30 RON becomes 1230. Store and exchange integers, check safe integer bounds for values and sums, and format only for display. Extend the scale table before adding currencies with other precision. Crypto is an asset class, not a supported settlement unit in this proposal.
3. Treat `date` as the user-recorded calendar date in validated YYYY-MM-DD format. Filter from January 1 inclusive to the next January 1 exclusive. Never group by creation timestamp. This is a reporting filter, not a legal determination of tax year.
4. Group the entire filtered result by currency and operation. Sum gross amounts, fees and withholding separately. Dividends, interest and coupons are recorded receipts. A purchase records expenditure. A sale records gross proceeds. Neither sales proceeds nor the difference between yearly purchases and sales establishes realized gain. That requires matching the units sold to acquisition costs and a verified treatment of costs.
5. Keep fees because two equal gross trades may have different charges. Defer quantity and unitPrice together until holdings or lot matching are in scope. Broker totals remain authoritative even when fractional units or rounding are involved. The first release cannot reconstruct positions or calculate realized gains.

Fictional example: a 100 EUR sale, 80 EUR purchase and 5 EUR dividend produce three groups. The dashboard reports 5 EUR of gross dividend receipts, not 25 EUR of profit. A 10 RON coupon stays separate.

## Main flow

### Public health check (api-foundation)

Express registers a completion logger, parses JSON up to 100 KiB and answers public `GET /health` with 200 and `{"status":"ok"}`. Parsing failures (400, 413 or 415) take precedence over routing. The default router is empty, so unmatched requests including direct `GET /api/health` reach the 404 handler. Before headers are sent, unexpected errors return 500. All errors use fixed codes and Romanian messages.

For JSON requests, numeric status 415 paired with `charset.unsupported` returns `UNSUPPORTED_CHARSET` and "Setul de caractere al cererii nu este acceptat." With `encoding.unsupported` it returns `UNSUPPORTED_CONTENT_ENCODING` and "Codificarea conținutului cererii nu este acceptată." Neither failure enters a route. The completion logger records only method and status once per response (api-foundation-fixes).

### Public navigation (web-router)

The “Navigare principală” links wrap on narrow screens and show keyboard focus. Only the active link has `aria-current="page"` and a bold underline. Unknown non-API paths retain their URL and offer “Acasă” with neither navigation link selected.

Only the routed view changes during navigation. App keeps the same status region and retry state without another automatic request. Express and the Vite proxy are unchanged. The health check remains the only API integration. Vite proxies `/api/missing` to Express for a JSON 404 and serves the app for `/apix/health`.

### Connection status (web-foundation)

On mount, Fetch sends one relative `GET /api/health` to Vite on strict port 5173. Vite forwards it to `http://localhost:3000/health`. It removes one leading `/api` segment, preserves the query string and ignores paths such as `/apix/health`.

A local `ref` tracks pending, success and failure without storing data. Only HTTP 200 with exactly `{"status":"ok"}` succeeds. The status region shows fixed Romanian messages. [Retry](../web/test/App.test.js) enters pending synchronously to prevent overlapping requests. There is no polling.

### Shared filters (web-state)

The first call to `useFiltersStore()` creates the `filters` store for that Pinia instance. Consumers read its properties directly or use `storeToRefs` when destructuring. Use synchronous actions for writes because direct assignment bypasses validation.

| Action | Accepted input and effect |
| --- | --- |
| `setAccountId(value)` | A nonblank string selects one account. Trimming only detects blanks, so the ID retains all original whitespace. Pass `null` for all accounts. |
| `setYear(value)` | An integer from 1000 through 9999 inclusive selects the calendar year. |
| `reset()` | Restore both initial defaults together. Set `accountId` to `null` and read `year` from the local clock again, even after New Year. |

Each setter changes only its own field. Invalid calls silently preserve both values without coercion. Server-side query validation and ownership checks belong to api-read (06).

[Navigation and connection retries](../web/test/main.test.js) preserve the selection. Filter actions make no requests. A separate Pinia instance or a full reload starts with fresh defaults because the app keeps both fields in memory only. Controls and results are planned for responsive-lists (07).

### Local storage operations (firestore-access)

1. `withFirestore(operation)` checks the exact [demo settings](../README.md#firestore-emulator) before lazy imports, after imports and before callback dispatch, including cached use. It rejects proxy settings to prevent redirection (C1). Invalid configuration yields `FIRESTORE_CONFIG` with “Configurarea Firestore este invalidă.”
2. Concurrent calls share initialization. The module creates its own `fiscaldesk-emulator` app and pins the default database to `127.0.0.1:8080` with SSL off. It rejects any pre-existing app with that name before client access (F1). Failed initialization clears the promise for retry while retaining any app the module created.
3. Trusted API callbacks finish their work inside the wrapper and return results without exposing the client. Initialization failures, synchronous throws and asynchronous rejections yield `FIRESTORE_UNAVAILABLE` with “Serviciul de stocare nu este disponibil.” No SDK cause or payload reaches the caller. No HTTP route invokes storage yet.

The [integration tests](../api/integration/) verify actual SDK rejection on local refusal and exercise unprivileged clients separately because Admin bypasses rules. Only the running test child removes `FIREBASE_EMULATOR_HUB` to avoid discovery outside the explicit endpoint.

The [offline helper](../api/integration/support.js) snapshots the environment before clearing the six inherited proxy variables. Tests can then inject each proxy individually. Success, synchronous throws and asynchronous rejections all restore absent, empty and populated values, both stream writers and the socket hook. Production validation still rejects each nonempty proxy on first use and cached calls (api-foundation-fixes).

Real Cloud Firestore integration remains outstanding. Live access requires explicit project selection, TLS, least-privilege backend credentials, deployed restrictive rules, indexes and two-user verification. Exclude emulator settings, synthetic identities and automatic fallback. Billing requires prior approval.

### Planned investment requests

1. After sign-in, wait for the authentication state before opening protected routes. Send the Firebase ID token as a bearer token. Clear private Pinia state on sign-out or identity change and discard late responses for the previous user.
2. In development the browser calls `/api/transactions` at `http://localhost:5173`. Vite proxies to `http://localhost:3000` and strips the leading `/api` once. Express receives `/transactions` with the query intact. In production serve the built SPA and proxy `/api/*` to Express over the same HTTPS origin with the same rewrite. Apply SPA history fallback only to non-API navigation. No Vite server in production.
3. Express verifies the token with Firebase Admin. Derive the owner from the verified UID. Reject unknown or server-owned input fields. Scope every collection query by UID and check each loaded document before returning or changing it. Check account ownership on filters and transaction links. Use the same 404 for absent and foreign IDs. Apply checks to updates and deletions as well as reads. Admin access bypasses client rules. Initially deny all direct browser reads and writes.
4. Validate allowed fields, types, lengths, enums, dates and money independently in the API. Use atomic read/check/write for dependent changes. Return a consistent error code and safe message, with field errors when useful. The browser checks `response.ok` and shows loading, empty, success or error states.

| Express interface | Success | Failures to demonstrate |
| --- | --- | --- |
| GET /accounts or /transactions, optionally /{id} | 200 list or detail | 400 invalid filters, 401 missing/invalid token, 404 missing or foreign resource |
| POST on either collection | 201 with created record | 400 invalid values, 401, 404 foreign account |
| PUT on either item | 200 updated record. Replace all editable fields, clearing omitted optional values. Preserve id, userId and createdAt. Only the server sets accountName on reassignment. | 400 missing required, invalid, unknown or server-managed fields, 401, 404 |
| DELETE on either item | 204 with no body | 401, 404, 409 linked transactions |

Return a generic 500 on unexpected failures. Never log tokens, financial payloads or private error details. For each new query test two users and cross-user IDs. Before authentication exists, keep reads restricted to an isolated local fixture environment with a fixed synthetic owner. Fail closed elsewhere. Remove that temporary path before enabling authenticated data access. Never deploy a bypass.

## Decisions

Rows with test links describe implemented behavior. Other decisions are proposed.

| ID | Choice and reason | Alternative and trade-off | Task |
| --- | --- | --- | --- |
| D1 | A standalone API package keeps startup and checks independent of the web package | Workspaces reduce repetition but require coordination | [api-foundation](../api/test/server.test.js) |
| D13 | Log only method and status on finish. After headers, preserve ended responses and interrupt unfinished ones to keep exception details private | Forwarding late errors to Express can expose exceptions on stderr (F1) | [api-foundation](../api/test/app.test.js) |
| D2 | Relative Fetch calls and one proxy contract keep URLs portable | Absolute API URLs require per-environment origins and CORS. Proxy rules must match in production | [web-foundation](../web/test/proxy.test.js) |
| D14 | HTML5 history supports direct paths and native Back/Forward. Tests reuse the routes with fresh memory history for isolation | Hash history avoids server fallback but changes URLs. Production hosting must serve the SPA for non-API navigation (20) | [web-router](../web/test/App.test.js) |
| D3 | Firebase Auth and server-side authorization cover every CRUD path | Custom sessions require another identity lifecycle. ID tokens require verification per request | api-identity |
| D4 | Flat owner-scoped collections support cross-account history | Nested transactions simplify one account but complicate all-account queries. Flat collections require explicit owner checks | firestore-access |
| D5 | Snapshot names avoid an extra account read per displayed row | Live name lookups reflect renames but add reads. Snapshots can differ from current names | transactions-api |
| D6 | Refuse deletion while children exist to preserve history | Cascades are convenient but can erase many operations. Users must resolve dependencies first | accounts-api |
| D7 | Integer amounts and explicit scales avoid binary rounding | A decimal library supports more precision but adds a dependency. Unsupported currencies must be rejected | transactions-api |
| D8 | Use reported gross totals and fees for cash records | Unit-level lots support performance analysis but require matching and precision rules | transactions-api |
| D15 | One store per Pinia instance shares filters across views while isolating apps and tests | A module-level singleton avoids a dependency but shares mutable state across apps | [web-state](../web/test/filters.test.js) |
| D16 | Validate the emulator target on every call and own a dedicated Admin app to prevent accidental reuse or redirection | Ambient apps simplify setup but can point elsewhere. Explicit isolation requires a separate implementation for live access | [firestore-access](../api/test/firestore.test.js) |
| D17 | Match both parser type and numeric 415 so callers can correct the charset or content encoding | Matching either field alone could misclassify unrelated exceptions that should return a safe 500 | [api-foundation-fixes](../api/test/app.test.js) |
| D18 | Clear inherited proxies inside each offline callback fixture so unrelated configuration errors cannot mask the result | Shell cleanup alone leaves direct test runs dependent on the caller's environment | [api-foundation-fixes](../api/test/firestore.test.js) |
| D9 | The API will use the shared filters for lists and summaries. The API groups all matching records independently of pages | Persisted aggregates may scale better but require synchronization. Initial volume must be small | api-read |
| D10 | Start with ordinary API reads and restrictive Firestore rules | Direct listeners improve freshness but introduce a second authorization surface | Deferred reserve |
| D11 | Keep one private PDF per transaction via Admin and existing Fetch | Multiple files and direct browser uploads require additional lifecycle and access rules. The API must cap request size | private-storage |
| D12 | Use one ordered query for sorting and paging | Client-only sorting is simpler but misorders page boundaries. Server orders require indexes | query-api |

## Extension constraints

- Accept optional `accountId` and `year` on transaction lists. Query by owner, optional account and a date range. Start with descending date and document ID as a stable tie-breaker. Record required composite indexes for the actual query shapes and verify them against Firestore before deployment.
- For multi-key sorting, allow date direction and a secondary operation type direction, then document ID as the final unique key. Test ties on both fields. Keep date first for the year range. Never compare amounts across currencies. Use the same ordered query for cursor pages and unpaged checks. Validate cursor fields, owner, filters and order on the server and always apply the verified UID independently. Reset on changes. Never sort just the loaded page.
- From api-read onward, GET /summary?year=YYYY with optional accountId uses the same scoped filter as GET /transactions without cursor or limit. Reject invalid years and foreign accounts. Group gross amounts, fees and withholding by currency and operation with safe integer checks. The dashboard reads this endpoint from responsive-lists onward. Refresh it after writes and filter changes, not page appends. Verify totals against unpaged fixtures, including an empty year and tied dates. A full filtered scan suits small datasets but costs reads.
- Bonus proposal: one fictional PDF per transaction, at most 2 MiB. Use authenticated PUT, GET and DELETE on /transactions/{id}/document with bounded raw bytes. Verify ID token, transaction owner and account, check type and PDF signature, and derive the private object path from verified UID and transaction ID. Deny direct Storage access. Reserve the attachment atomically on the transaction before upload, clear failed reservations safely, and block parent deletion with 409 until removal finishes. Test retries, foreign IDs and concurrent deletion. Serve as a download without public links. [Cloud Storage for Firebase](https://firebase.google.com/docs/storage/admin/start) requires Blaze. Confirm billing approval before activation.
- A later listener may observe only owner-scoped changes under independently tested read rules. Keep writes denied. Invalidate and refetch affected pages and totals via the API, unsubscribe on logout and reset stale cursors. Keep ordinary CRUD operational without listeners.
- Deployment requires separate runtime secrets, production indexes and rules, HTTPS routing, authorized authentication domains and a two-user smoke test. Never place service credentials in Vite variables or static output.

## References

[Course Vite proxy](https://mihai-gheorghe.gitbook.io/tic/advanced-vuejs/vite) · [Verify ID tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens) · [Firestore rule conditions](https://firebase.google.com/docs/firestore/security/rules-conditions) · [Query cursors](https://firebase.google.com/docs/firestore/query-data/query-cursors)
