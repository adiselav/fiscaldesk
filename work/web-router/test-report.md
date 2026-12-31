---
task: web-router
artifact: test-report
round: 1
tested_commit: ddee5dd
verdict: pass
---

# Test report: web-router, round 1

## Environment

- Ubuntu 24.04.5 LTS on WSL2, Node 24.24.0 via nvm use, npm 11.21.3. Local Express on 3000 and Vite on 5173. Playwright drove headless Chromium 148.0.7778.96 on Windows. No storage, credentials or external application services.
- Started clean on web-router. Confirmed scope v1, approved plan v2 (critique round 1), completed development and approved review round 1. The last implementation commit was 4370b4e. Only workflow records followed. `git diff c901df6 HEAD -- . ':!work'` was empty at the tested commit.
- Prior development and review results supplied context only. All results below come from this round. Each suite, lint and build ran once after clean installation.

## Automated tests

- `npm --prefix api ci` and `npm --prefix web ci` succeeded (143 and 197 packages added respectively). API reported zero vulnerabilities. See the existing web issue below.
- `npm --prefix web test` (Vitest 5.1.2) passed 25/25 across two files. `npm --prefix api test` (node:test) passed 10/10. Total 35 passed, 0 failed, 0 skipped.
- `npm --prefix web run lint` and `npm --prefix api run lint` each reported zero errors and warnings. `npm --prefix web run build` succeeded with Vite 8.4.6 (30 modules). No API build script.
- Verified that main.js installs createWebHistory before mount. App.test.js creates a real router with fresh memory history and shared routes per render, awaits readiness and cleans up after each test.

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes | pass — 2 initial routes, clicks both ways, Romanian purpose and limitations, active links and one relative request |
| T2 | yes | pass — nested miss retained, no current link, recovery outside nav |
| T3 | yes | pass — same status node through pending, failure, navigation and successful retry, two requests total |
| T4 | yes | pass — 13 cases covering exact success, unsafe details, network and response errors, duplicate retry exclusion and recovery |
| T5 | yes | pass — 8 proxy cases including ports, boundary and exact rewrite to `/health?q=%2Fapi&x=1&x=2` |
| T6 | yes | pass — 10 HTTP, parsing, safe error, port and startup regressions |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T1, M1, M2, router entry inspection | pass |
| R2 | T1, M1 | pass |
| R3 | T2, T3, M1, M2, M5, E1 | pass |
| R4 | T1, T2, M2 | pass |
| R5 | T1–T4, M1–M3 | pass |
| R6 | T5, T6, M4, M5, E2 | pass |
| R7 | T1–T6, test setup inspection, both linters and web build | pass |

## Exploratory checks

Browser request logging tracked documents and Fetch separately from deliberate HTTP probes. Each M2 traversal used a fresh page at the specified width.

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| M1 | Open then reload /, /despre and /necunoscut/a on 5173 | Matching heading and retained URL, one document and health GET per load | Six documents, six GET /api/health, visible success throughout completed loads. Headings were FiscalDesk, Despre FiscalDesk and Pagina nu a fost găsită. About explained investment tracking, annual currency totals and ANAF D212 preparation in Romanian and excluded filing and final tax determination. | pass |
| M2a | At 360 and 1366 CSS px, Tab through navigation and recovery, use Enter to recover and visit Despre, then Shift+Tab and Enter to return after history checks | Accessible links, visible focus, correct selection and no horizontal clipping | Navigare principală exposed Acasă and Despre as links. Focus had a solid 3 px blue outline. Only the matching nav link had aria-current=page, weight 700 and underline. Neither was current on a miss. All links fit and document scroll widths equalled 360 and 1366 on all views. | pass |
| M2b | From /necunoscut/a recover to / and visit /despre, then Back twice and Forward twice at both widths | Restore the original miss and both known views without reload or refetch | Back reached / then /necunoscut/a. Forward reached / then /despre. URL, heading and selection matched each step. Same visible success node and only the initial document and health GET per traversal. Independently confirms the optional critique suggestion. | pass |
| M3 | Stop Express, reload About, follow Acasă, restart Express, click Reîncearcă once, briefly hold and release the real request, revisit About | Safe failure persists, no retry while pending, one extra GET restores success | Vite logged ECONNREFUSED. The UI showed “Conexiunea nu a putut fi verificată.” and retry on both pages. One retry showed “Se verifică conexiunea…” without a button, then “Conexiunea funcționează.” persisted on About without retry. | pass |
| M4 | Open /api/health?q=%2Fapi&x=1&x=2 and /api/missing in Chromium and curl, requesting text/html on the curl miss | Express JSON 200 and 404 without Vue | Both pairs logged GET 200 and GET 404. application/json returned exactly `{"status":"ok"}` and NOT_FOUND with “Resursa nu a fost găsită.” respectively. No app root or automatic Fetch. T5 verifies query preservation because health does not echo it. | pass |
| M5 | Open /apix/health in a fresh tab | SPA fallback outside the API boundary | Original address and missing heading, only the automatic health GET reached Express. | pass |
| E1 | Open /lipsa?x=1#test | Preserve simple miss, query and fragment | Full address retained with missing heading and Acasă recovery. | pass |
| E2 | Compare direct /health and /api/health on 3000 with /api/health and /api/api/health on 5173 | Strip exactly one prefix | Both pairs returned health 200 then JSON NOT_FOUND 404 in the listed order. | pass |

Both temporary servers stopped and neither port had a listener afterward. Browser contexts closed. No persistent test data. Authentication and stored writes do not apply to these public routes. Production deep links remain for deployment.

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| Existing KI-web-foundation-1 and TD-web-foundation-1 remain open. Web ci again warned about deprecated glob 13.0.7 and four moderate vulnerabilities. Prior records identify the test toolchain. No fixes applied or new issues found. | Minor (review F1), moderate (npm) |

## Decision

Pass. All seven requirements verified with no blocked checks. Continue with task-gitops.
