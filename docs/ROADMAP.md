# Roadmap

The roadmap covers 20 approved tasks. Verify the core application (01–15) before starting optional extensions (16–20).

## Increments

Stages 1–9 follow the [assignment](https://mihai-gheorghe.gitbook.io/tic/evaluation/individual-assignment). Stage 10 is optional finalization. B marks optional extensions. Each row has one implementation layer. Estimates include additions and deletions in production, including hand-written configuration. Runtime counts new direct dependencies. Risk indicates how likely a task is to exceed its size limits.

| # | Stage | Slug | Layer | Lines | Files | Runtime | Risk | Acceptance evidence required | Status | PR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | 1 | api-foundation | API | 85–145 | 4–6 | 1 express | Low | Express 5 reads PORT, parses JSON, logs safely, returns health 200 and unknown route 404. Test without a persistent server. | done | [#1](https://github.com/adiselav/fiscaldesk/pull/1) |
| 02 | 2 | web-foundation | Web | 115–205 | 6–9 | 1 vue | Medium | Minimal JS create-vue build, Vitest render and relative /api/health from Vite 5173 reach existing Express 3000 as /health. No API edits. | done | [#2](https://github.com/adiselav/fiscaldesk/pull/2) |
| 03 | 2 | web-router | Web | 40–85 | 3–5 | 1 vue-router | Low | Register Router, verify route navigation and unknown-path fallback. | done | [#3](https://github.com/adiselav/fiscaldesk/pull/3) |
| 04 | 2 | web-state | Web | 45–95 | 3–5 | 1 pinia | Low | Pinia holds account and year filters. Changing and resetting them is isolated between store instances. | done | [#4](https://github.com/adiselav/fiscaldesk/pull/4) |
| 05 | 3 | firestore-access | API | 65–125 | 3–5 | 1 firebase-admin | Low | Admin connects to isolated test storage. Missing configuration fails closed. Rules reject direct browser reads and writes. | done | [#5](https://github.com/adiselav/fiscaldesk/pull/5) |
| 06 | 4 | api-read | API | 210–280 | 6–9 | 0 | High | GET lists and details for both entities. One owner/account/year filter serves history and the separate annual summary. Check foreign IDs, year edges, separate currencies and safe sums. | planned | — |
| 07 | 4 | responsive-lists | Web | 220–290 | 7–10 | 0 | High | Reuse a Fetch client, filters and list states for accounts and transactions. A compact dashboard table displays API totals on phone and desktop. Test empty, error and filter changes. | planned | — |
| 08 | 5 | seed-demo | API | 85–145 | 2–4 | 0 | Low | Repeatably seed two fictional owners, linked accounts, year boundaries, tied dates and currencies. Refuse non-test targets. | planned | — |
| 09 | 6 | api-identity | API | 85–160 | 4–7 | 0 | Medium | Replace test identity with verified Firebase UID on every private route including totals. Invalid token gets 401. Two users cannot discover each other's data by ID, filter or query. | planned | — |
| 10 | 6 | web-auth | Web | 185–270 | 6–9 | 1 firebase | High | Shared registration/login form, logout, auth readiness guard and bearer Fetch. Clear private Pinia state and ignore late responses after identity changes. Test protected reload and logout. | planned | — |
| 11 | 7 | accounts-api | API | 150–225 | 4–7 | 0 | Medium | POST, PUT and DELETE owned accounts. PUT replaces all editable fields and clears an omitted description. Reject missing required or invalid fields, forged owner and foreign IDs. Rename preserves snapshots. Linked deletion returns 409 and empty deletion 204. | planned | — |
| 12 | 7 | transactions-api | API | 225–290 | 5–9 | 0 | High | Validate integer amounts, fees, withholding, date and enums for POST and PUT. PUT replaces all editable fields, rejects missing required fields and clears omitted symbol or notes. Verify owner and parent atomically. Check reassignment, snapshot, delete, forged links and concurrent parent deletion. | planned | — |
| 13 | 8 | accounts-web | Web | 150–225 | 4–7 | 0 | Medium | Reuse account list and one add/edit form. Validate input, confirm deletion and explain 409. Refresh affected filters after edits. | planned | — |
| 14 | 8 | transactions-web | Web | 220–290 | 5–9 | 0 | High | Extend existing history with one add/edit form, owned account picker, exact decimal parsing and confirmed delete. Preserve filters and refresh history and summary. Test rejected input and successful mutations. | planned | — |
| 15 | 9 | validation-feedback | Web | 90–170 | 4–8 | 0 | Medium | Map existing API errors to accessible Romanian messages on both forms. Test field focus, retained input and retry. No API changes. | planned | — |
| 16 | B | query-api | API | 160–245 | 4–7 | 0 | Medium | Add optional indexed multi-key ordering and bounded cursors to history only. Old requests still work. Reject invalid cursors. Test tied keys, two owners and identical totals on different pages. | planned | — |
| 17 | B | advanced-history | Web | 145–235 | 4–7 | 0 | Medium | Sort controls and infinite scroll share one query state. Reset on filters or order change, discard stale responses, retry on failure, stop at end. Demonstrate two pages, no duplicates and unchanged totals. | planned | — |
| 18 | B | private-storage | API | 185–275 | 5–8 | 0 | High | Admin handles one private sample PDF per transaction. Verify token and parent, reject oversized or invalid files and foreign access. Check authorized retrieval, removal and deletion policy. Deny direct bucket access. | planned | — |
| 19 | B | document-upload | Web | 110–190 | 3–6 | 0 | Medium | Use authenticated API to submit, retrieve and remove a fictional PDF. Test invalid selection, retry, deletion conflict and user switch. No public download links. | planned | — |
| 20 | B | deployment | Operations | 70–165 | 3–7 | 0 | Medium | Deploy existing builds and API with Firestore, rules, indexes and private server configuration. Verify HTTPS, prefix rewrite, deep links, two-user CRUD, paging and private attachment access in production. No app source changes. | planned | — |

## Corrective increments

These corrections are separate from the 20 approved tasks. Task 06 (`api-read`) remains next.

| Slug | Correction | Status | PR |
| --- | --- | --- | --- |
| api-foundation-fixes | Distinguish two JSON parser failures with HTTP 415 (01) and isolate inherited proxies in offline Firestore tests (05). [Regression results](../work/done/api-foundation-fixes/test-report.md) | done | [#6](https://github.com/adiselav/fiscaldesk/pull/6) |

## Scope boundaries and checks

- Every task follows the [eight skills](../.agents/README.md) in separate conversations, one branch and PR, Conventional Commits 1.0.0, student-confirmed scope and personal merge without squash. The student reads the plan, critique and review. Keep documentation current through task-doc-updates and archive records in work/done/. Preserve at least one identifiable commit per mandatory stage and genuine GitHub pushes on at least five distinct days.
- Plan at most 200 lines. Estimate in planning and independently in critique. In review and before GitOps publication record production lines changed, production files changed, new runtime dependencies, plan lines and verdict. Compare the entire branch against the base with Git numstat, file status and commit history. Count additions plus deletions. Exclude only tests, documentation and demonstrably generated files. Count editable scaffold source and production manifests. No more than 300 lines, 10 files or one new runtime dependency. Split before exceeding any ceiling.
- Every row includes automated checks in its layer (node:test or Vitest), applicable build and lint, and exploratory verification of the running system. Include each success criterion and data/security failure cases. Test operations changes with repeatable HTTP smoke checks. Keep manual evidence for UI and permissions. Never claim an unrun check.
- 02: inspect the pinned generator's [base](https://github.com/vuejs/create-vue/blob/main/template/base/package.json) and [Vitest](https://github.com/vuejs/create-vue/blob/main/template/config/vitest/package.json) manifests. Choose minimal JavaScript and Vitest, defer Router and Pinia to 03 and 04. Check the actual manifest before proceeding. No runtime exemption for generators.
- 06–09: fixed synthetic identity only in isolated tests, tracked as debt in 06 and removed by 09. No public data access before authentication. Verify with two identities again after every new endpoint.
- 06 and 07 absorb annual-summary-api and annual-dashboard as read-only work. Budget 06 for shared queries and detail reads (140–180), grouping and endpoint (70–100). Budget 07 for shared UI and lists (160–210) and a table (60–80). No charts, pagination or forms here. If either estimate fails, split that layer into a separate summary task (21 total for one split, 22 for both).
- 12 combines a single validation contract (75–100), ownership and reference checks (65–85) and mutations (85–105). Reuse existing reads and error handling. If oversized, split the independently testable money contract first. 14 adds actions to 07 instead of rebuilding history. Separate the editor if it cannot fit.
- Stage 10 is a release check after 15. Record end-to-end integration checks in the test report and update the documentation. Track fixes and optimizations as separate tasks. Verify the core release before starting extensions.

- 18 and 19 remain separate. Verify [Blaze billing requirements](https://firebase.google.com/docs/storage/admin/start) and obtain explicit student approval before enabling paid services. Use existing Admin and raw bounded PDF requests. 20 assumes an existing deployment target requiring configuration only. Split any application changes by layer and verify costs before provisioning.
- Optional extensions require separate authorization. No paid service is approved. Firestore listeners remain an unscheduled alternative requiring separate security rules and UI tasks.

## Requirements traceability

| Requirement | Tasks | Verification |
| --- | --- | --- |
| Account and transaction CRUD | 01–02, 06–07, 11–15 | Create, list, open, edit and delete both resources through the UI and API. Check filters, rejected inputs, HTTP status codes and visible errors. |
| NoSQL relationships | 05–06, 08, 11–12 | Inspect seeded records and owner/account/year queries. Rename an account and verify the stored name remains unchanged. Confirm linked deletion returns 409. |
| Authentication and isolation | 05–06, 09–12 | Register, sign in and sign out. Test protected navigation, invalid tokens, foreign IDs, cross-owner links and denied direct browser access with two fictional users. |
| Annual summaries | 06–08, 12, 14 | Compare totals with fixtures across year boundaries. Separate currencies and operation types. Keep sale proceeds distinct from gains. |
| Responsive interface | 02–04, 07, 10, 13–15 | Check dashboard, navigation, lists, forms and validation on mobile and desktop. |
| Architecture and request flow | All applicable tasks | Trace a user action through Vue, Express and Firestore and back. Link the relevant code and tests to decisions, alternatives and trade-offs in [Architecture](ARCHITECTURE.md). |
| Independent changes | Cross-cutting | Verify a change without AI assistance or AI completion, demonstrate its behavior and retain the commit. |
| Development records | All tasks | Check branch and PR history, phase records, review verdicts, automated results and manual evidence against each acceptance criterion. |

## Optional extensions

| Capability | Tasks | Acceptance criteria |
| --- | --- | --- |
| Full deployment | 20 | Verify HTTPS, routing, authentication and two-user CRUD across the deployed UI, API and Firestore. |
| Multi-criteria sort | 16–17 | Confirm two sort keys affect ordering and ties resolve deterministically. |
| Infinite scroll | 16–17 | Load multiple pages without gaps or duplicates on stable data. Reset on query changes and verify annual totals remain independent of pagination. |
| Firebase Storage | 18–19 | Upload, retrieve and remove one private PDF per transaction (maximum 2 MiB). Reject invalid or oversized files and access by another user. |
| Firestore listeners | Unscheduled | Verify that an authorized change appears in a second session for the same owner. Deny other users access and keep direct browser writes blocked. |

## Follow-ups

| Slug | Description | Found in |
| --- | --- | --- |
| web-state | Task 04 delivered shared account and year filters with Pinia. | web-foundation, web-router |
| api-read | Task 06 scopes reads by owner and validates query filters and account ownership on the server. | web-state, firestore-access |
| seed-demo | Task 08 supplies isolated synthetic fixtures for scoped reads. | firestore-access |
| api-identity | Task 09 verifies ownership using Firebase ID tokens. | firestore-access |
| responsive-lists | Task 07 adds controls and uses the shared selection for history and annual totals. | web-state |
| web-auth | Task 10 clears private state on sign-out or identity change. | web-state |
| deployment | Task 20 verifies production deep links, SPA fallback, live Firestore configuration and deployed rules. | web-router, firestore-access |
| fiscal-research | D212 guidance, annual estimates and CASS analysis only after separate verification of relevant official ANAF sources by year | Product brief |
| currency-conversion | Verify source, rate date and rounding before converting currencies | Product brief |
| data-tools | Consider CSV import, PDF export and charts as separate future tasks | Product brief |

**Real Cloud Firestore integration remains unassigned.** Task 05 verified only the emulator. Discuss a separate backend change with the student after task 09 and before the core assessment following task 15. Task 20 covers configuration and verification only. The [approved plan](../work/done/firestore-access/plan.md#risks) records this gap.

Outside v1: ANAF submission, SPV, broker APIs, official XML, full tax calculations, tax advice and automated market prices.

[Assessment](https://mihai-gheorghe.gitbook.io/tic/evaluation/individual-assignment) · [Workflow](https://mihai-gheorghe.gitbook.io/pwcc-suport-seminar/dezvoltare-cu-coding-agents)
