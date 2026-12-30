# FiscalDesk

FiscalDesk is a web application in development for individual investors in Romania who keep accounts with different brokers, banks or crypto platforms. At the end of the year, a single bank statement may show only the net dividend received, while a broker’s report lists the gross dividend and the tax withheld. FiscalDesk will let users record that payment once, link it to the investment account and check the amounts against both statements. Users will be able to add, view, correct and delete accounts and transactions in Romanian. The annual view will group purchases, sales, dividends, interest and coupons by currency and show fees and withheld tax separately. Investors who need to complete [ANAF Form 212](https://static.anaf.ro/static/10/Anaf/AsistentaContribuabili_r/Toateformularele/Toate_Formularele.html) can use these records to review their figures. The first release will report sale proceeds without calculating taxable gains, determining filing obligations or submitting a return.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| Public health check | `GET /health` returns HTTP 200 and `{"status":"ok"}` | api-foundation |

The standalone Express 5 API runs without credentials or external services. The browser client, Firebase integration and investment records are [planned](docs/ROADMAP.md).

## Requirements

- Node.js 24.24.0 with bundled npm. Use Bash in Ubuntu WSL with NVM loaded.
- For the development workflow, use Git, GitHub CLI and a coding agent that supports repository skills.

## Setup

From the repository root, select the version in `.nvmrc` and install the locked API dependencies.

```bash
nvm use
npm --prefix api ci
```

## Configuration

Set `PORT` in the environment to decimal digits representing 1–65535. Leading zeros are allowed. An unset port defaults to 3000 silently. An empty or invalid value triggers one Romanian warning and selects 3000 without printing the supplied value.

## Run

```bash
npm --prefix api run dev
```

In a second terminal, check the default port with `curl -i http://localhost:3000/health`. Expect HTTP 200, the health JSON above and one `GET 200` log entry. To use another port, stop the server with Ctrl+C, run `PORT=3101 npm --prefix api run dev` and adjust the URL.

Call Express directly without the planned Vite prefix. Direct `GET /api/health` returns 404. Express parses `application/json` objects and arrays up to 100 KiB (102400 bytes) before routing. JSON errors contain a stable `code` and a Romanian `message`.

| HTTP | Code | Cause |
| --- | --- | --- |
| 400 | `INVALID_JSON` | Invalid JSON body |
| 413 | `PAYLOAD_TOO_LARGE` | JSON body exceeds 100 KiB |
| 404 | `NOT_FOUND` | No matching route |
| 500 | `INTERNAL_ERROR` | Unexpected failure before headers are sent |

## Test

```bash
npm --prefix api test
npm --prefix api run lint
```

The Node test runner opens and closes temporary HTTP listeners. ESLint requires zero warnings and errors. There is no API build step or web package yet. See the [test report](work/done/api-foundation/test-report.md) for manual checks.

## Development workflow

Follow the [individual assignment](https://mihai-gheorghe.gitbook.io/tic/evaluation/individual-assignment) and [seminar](https://mihai-gheorghe.gitbook.io/pwcc-suport-seminar/dezvoltare-cu-coding-agents). The [eight skills](.agents/README.md) come from [the instructor's workflow at 53920d4](https://github.com/or-mihai-or-gheorghe/agent-assisted-development-workflow/tree/53920d40bc23a61eabb99ea42d72c2e08f0368d6).

The student supplies `AGENTS.md` and `docs/standards/` before the first task. Use one conversation per phase and one branch and pull request per task. Keep active records in `work/<slug>/` and completed records in `work/done/<slug>/`. The student confirms scope, reads the plan, critique and review, and personally merges after documentation and verification.
