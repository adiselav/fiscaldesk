# FiscalDesk

FiscalDesk is a web application in development for individual investors in Romania who keep accounts with different brokers, banks or crypto platforms. At the end of the year, a single bank statement may show only the net dividend received, while a broker’s report lists the gross dividend and the tax withheld. FiscalDesk will let users record that payment once, link it to the investment account and check the amounts against both statements. Users will be able to add, view, correct and delete accounts and transactions in Romanian. The annual view will group purchases, sales, dividends, interest and coupons by currency and show fees and withheld tax separately. Investors who need to complete [ANAF Form 212](https://static.anaf.ro/static/10/Anaf/AsistentaContribuabili_r/Toateformularele/Toate_Formularele.html) can use these records to review their figures. The first release will report sale proceeds without calculating taxable gains, determining filing obligations or submitting a return.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| Public health check | `GET /health` returns HTTP 200 and `{"status":"ok"}` | api-foundation |
| Connection status | Romanian Vue 3 page with automatic verification and manual retry via `GET /api/health` | web-foundation |
| Romanian navigation | **Acasă** (`/`), **Despre** (`/despre`) and a link home from unknown pages | web-router |
| Shared filters | [Pinia store](web/src/stores/filters.js) for developers. Filter controls are planned for task 07. | web-state |
| Local Firestore access | Backend-only [`withFirestore(operation)`](api/src/firestore.js) for synthetic data in the emulator | firestore-access |

The Vue client and Express 5 API start without Firebase settings or credentials. The health check does not exercise storage. **Real Cloud Firestore integration remains outstanding.** Investment records and authentication are [planned](docs/ROADMAP.md).

### Account and year filters

Call `useFiltersStore()` in Vue setup to share the selection across routes. It starts with all accounts (`accountId: null`) and the browser's current local year. Use `setAccountId(value)` and `setYear(value)` for [validated updates](docs/ARCHITECTURE.md#shared-filters-web-state). Call `reset()` to clear the account and read the local year again.

Filters stay in memory until a full reload. Changing them sends no requests and leaves the URL unchanged. Pinia needs no additional configuration.

## Requirements

- Node.js 24.24.0 with bundled npm. Use Bash in Ubuntu WSL with NVM loaded.
- For Firestore integration tests only, put JDK 25 and Firebase CLI 16.0.1 on PATH in WSL. Testing used Temurin 25.0.5.1+2 and Firestore emulator 1.23.0. The CLI may download the emulator on first use.
- For the development workflow, use Git, GitHub CLI and a coding agent that supports repository skills.

## Setup

From the repository root, select the version in `.nvmrc` and install the locked dependencies for both packages.

```bash
nvm use
npm --prefix api ci --include=optional
npm --prefix web ci
```

## Configuration

Set `PORT` in the environment to decimal digits representing 1–65535. Leading zeros are allowed. An unset port defaults to 3000 silently. An empty or invalid value triggers one Romanian warning and selects 3000 without printing the supplied value.

### Firestore emulator

Keep optional API dependencies installed for the Firestore client. The API accepts only `GCLOUD_PROJECT=demo-fiscaldesk` and `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080` (no scheme). Keep both values stable during operations and retries. Missing or different settings and nonempty proxy variables listed below cause `FIRESTORE_CONFIG`, even with a proxy bypass list. There is no cloud fallback.

[firebase.json](firebase.json) selects single-project mode, disables the UI and binds Firestore to IPv4 loopback. Use only the default database. [firestore.rules](firestore.rules) denies direct reads and writes at every depth, including for signed-in clients. Firebase Admin bypasses these rules.

## Run

Run `nvm use` from the repository root in each terminal. Start Express in the first terminal on port 3000.

```bash
unset PORT
npm --prefix api run dev
```

Start Vite in the second terminal. Port 5173 must be free.

```bash
npm --prefix web run dev
```

Open [FiscalDesk](http://localhost:5173). Use Tab to focus a link and Enter to follow it. The current link is bold and underlined. **Despre** explains the planned D212 workflow. Links and browser Back/Forward change pages without reloading or repeating the connection check.

Open or refresh [an unknown path](http://localhost:5173/necunoscut/a). The address stays unchanged and “Pagina nu a fost găsită” appears. Select **Acasă** to return home.

Each full load checks the connection once. Every page shows “Se verifică conexiunea…” during the request. Only HTTP 200 with exactly `{"status":"ok"}` shows “Conexiunea funcționează.”

To test recovery, stop Express and reload the page. Network errors, other HTTP statuses and invalid responses show “Conexiunea nu a putut fi verificată.” Restart Express and select **Reîncearcă** to check again without reloading. The button disappears during the request and returns only on failure.

### Verify the API

Vite forwards `curl -i http://localhost:5173/api/health` to Express as `GET /health`. Check Express directly with `curl -i http://localhost:3000/health`. Expect HTTP 200, the health JSON above and one `GET 200` log entry. For standalone API testing on another port, stop the server with Ctrl+C, run `PORT=3101 npm --prefix api run dev` and adjust the URL.

The Vite development proxy always targets port 3000. On port 5173, `/api/missing` returns the Express JSON 404, while `/apix/health` displays the missing page. On port 3000, Express returns 404 for `GET /api/health`. Express parses `application/json` objects and arrays up to 100 KiB (102400 bytes) before routing. JSON errors contain a stable `code` and a Romanian `message`.

| HTTP | Code | Cause |
| --- | --- | --- |
| 400 | `INVALID_JSON` | Invalid JSON body |
| 413 | `PAYLOAD_TOO_LARGE` | JSON body exceeds 100 KiB |
| 415 | `UNSUPPORTED_CHARSET` | Unsupported JSON charset, such as `iso-8859-1`. Send UTF-8. |
| 415 | `UNSUPPORTED_CONTENT_ENCODING` | Unsupported `Content-Encoding`, such as `x-marker`. Send uncompressed JSON or use gzip. |
| 404 | `NOT_FOUND` | No matching route |
| 500 | `INTERNAL_ERROR` | Unexpected failure before headers are sent |

To verify both 415 responses, send these requests in order. Express rejects each body before route lookup and logs only `POST 415`. A valid body on the same path reaches the 404 handler. The 100 KiB limit applies after decompression.

```bash
curl -i -H 'Content-Type: application/json; charset=iso-8859-1' -d '{}' http://localhost:3000/missing
curl -i -H 'Content-Type: application/json' -H 'Content-Encoding: x-marker' -d '{}' http://localhost:3000/missing
```

## Test

```bash
npm --prefix api test
TZ=Europe/Bucharest npm --prefix web test
npm --prefix api run lint
npm --prefix web run lint
npm --prefix web run build
```

The Node test runner opens and closes temporary HTTP listeners. ESLint requires zero warnings and errors. Vitest runs the component, routing, proxy, startup and filter tests once. The Bucharest timezone lets the year rollover tests distinguish local midnight from UTC. Vite writes the production build to `web/dist/`. The development proxy is separate from the build. The API has no build step.

The ordinary API suite needs no emulator or proxy cleanup. Offline Firestore tests temporarily clear `HTTP_PROXY`, `HTTPS_PROXY`, `GRPC_PROXY` and their lowercase forms. Keep the separate emulator setup below for integration tests.

The [corrective regression report](work/done/api-foundation-fixes/test-report.md) records 21/21 API tests in each environment (all six variables unset or inherited together), 50/50 web tests and 7/7 exploratory checks. Both linters reported zero warnings and errors. The web build passed. See [known issues](docs/KNOWN_ISSUES.md) for install warnings.

See the [API](work/done/api-foundation/test-report.md), [connection](work/done/web-foundation/test-report.md), [navigation](work/done/web-router/test-report.md) and [shared filter](work/done/web-state/test-report.md) reports for manual checks and [technical debt](docs/TECH_DEBT.md) for web test dependency warnings.

### Firestore integration tests

Run these separately from the ordinary suites, from the repository root in a signed-out shell without cloud credentials or SDK debug logging. Leave port 8080 closed for the first probe. Wait for the SDK to reject the read before starting the emulator. The CLI supplies the emulator host and manages startup and shutdown for the running suite.

```bash
nvm use
java -version
firebase --version
unset grpc_proxy https_proxy http_proxy GRPC_PROXY HTTPS_PROXY HTTP_PROXY
unset FIRESTORE_EMULATOR_HOST GCLOUD_PROJECT GOOGLE_CLOUD_PROJECT FIREBASE_CONFIG GOOGLE_APPLICATION_CREDENTIALS
GCLOUD_PROJECT=demo-fiscaldesk FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node --test api/integration/unavailable.js
test -f firestore.rules && firebase emulators:exec --only firestore --project demo-fiscaldesk --config firebase.json 'GCLOUD_PROJECT=demo-fiscaldesk node --test api/integration/firestore.js'
```

Check that the rules load without warnings. Admin must create, read and delete a synthetic document and confirm its absence. Anonymous and simulated owner clients must receive `permission-denied` for get, list, create, update and delete on accounts, transactions and nested account notes. Admin checks that each of the 30 attempts leaves data unchanged.

For an independent check, run `firebase emulators:start --only firestore --project demo-fiscaldesk --config firebase.json`. In another terminal run `curl --noproxy '*' -i 'http://127.0.0.1:8080/v1/projects/demo-fiscaldesk/databases/(default)/documents/accounts/manual-probe'`. Expect HTTP 403 PERMISSION_DENIED. Stop the emulator.

The [Task 05 test report](work/done/firestore-access/test-report.md) records 14/14 API tests, 50/50 web tests, 1/1 stopped-emulator test (42.31 s) and 33/33 running-emulator tests including parent tests. No tests failed, were cancelled or skipped. Both linters and the web build passed.

## Development workflow

Follow the [individual assignment](https://mihai-gheorghe.gitbook.io/tic/evaluation/individual-assignment) and [seminar](https://mihai-gheorghe.gitbook.io/pwcc-suport-seminar/dezvoltare-cu-coding-agents). The [eight skills](.agents/README.md) come from [the instructor's workflow at 53920d4](https://github.com/or-mihai-or-gheorghe/agent-assisted-development-workflow/tree/53920d40bc23a61eabb99ea42d72c2e08f0368d6).

The student supplies `AGENTS.md` and `docs/standards/` before the first task. Use one conversation per phase and one branch and pull request per task. Keep active records in `work/<slug>/` and completed records in `work/done/<slug>/`. The student confirms scope, reads the plan, critique and review, and personally merges after documentation and verification.
