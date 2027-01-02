---
task: firestore-access
artifact: scope
version: 1
status: confirmed
branch: firestore-access
roadmap_item: firestore-access
---

# Scope: Isolated Firestore access for the API

## Goal

Complete university stage 3. Developers can verify that the API can store and retrieve synthetic data through Firebase Admin while direct client access is denied.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Provide backend-only Admin access to isolated Firestore. | With only `demo-fiscaldesk` at `127.0.0.1:8080` and no real credentials, Admin writes, reads back and removes a unique synthetic document in the default database. |
| R2 | Reject unsafe configuration before connecting. | Missing, blank or malformed host or project settings, other hosts, ports or project IDs fail before any connection, even with ambient cloud configuration. |
| R3 | Fail safely when storage is unavailable. | With the emulator stopped, a storage operation fails without cloud fallback or disclosure of credentials, tokens, payloads or internal errors in application output. |
| R4 | Deny all direct reads and writes at every document depth. | Under the checked-in rules, anonymous and simulated signed-in clients receive permission denied for get, list, create, update and delete on representative account, transaction and nested paths, and Admin verifies unchanged data. |
| R5 | Preserve independent API startup and public behavior. | Without Firebase configuration, imports open no connections, Express starts, GET /health returns 200 with `{"status":"ok"}` and existing routing, JSON error and logging tests pass. |

## Out of scope

- Web changes, new endpoints, domain queries, seed scripts, identity bypasses, authentication, CRUD, real projects, billing, deployment and unrelated upgrades.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Admin and Firestore emulator | Exercises SDK and rules offline with a demo ID | Requires CLI and Java | Chosen |
| Dedicated cloud project | Real infrastructure | Credentials and live resource risk | Rejected |
| In-memory fake alone | Fast isolation | Cannot prove connectivity or rules | Rejected |

Sources:

- [Assignment](https://mihai-gheorghe.gitbook.io/tic/evaluation/individual-assignment) · [Workflow](https://mihai-gheorghe.gitbook.io/pwcc-suport-seminar/dezvoltare-cu-coding-agents)
- [Emulator](https://firebase.google.com/docs/emulator-suite/connect_firestore) · [Rules testing](https://firebase.google.com/docs/firestore/security/test-rules-emulator) · [Admin package](https://registry.npmjs.org/firebase-admin/14.7.0)

## Constraints and assumptions

- JavaScript ESM, Express 5.3.0, JS-1/2 and SEC-1/2. Keep secrets outside Git and browser bundles. Romanian user-facing errors, no emojis. Admin bypasses rules, so test permissions with unprivileged clients.
- Node 24.24.0 satisfies firebase-admin 14.7.0 (Node >=22). Retain its optional Firestore dependency. Package metadata only.
- Emulator prerequisites in WSL are Java 21 and Firebase CLI 16.0.1. Neither was on PATH during scoping.
- TEST-1/2: cover each outcome with node:test, retain existing suites, require zero lint warnings and record manual permission checks. No API build. Ordinary API tests run without the emulator. Acceptance requires a separate emulator integration run covering Admin access and security rules.

## Impact

- Code areas touched: API connection module, manifest, generated lockfile, Firestore rules, emulator configuration and tests.
- Blast radius: low with isolated storage and unchanged HTTP surface.
- Increment budget: 65–125 production additions plus deletions across 3–5 files including configuration, one new runtime dependency (firebase-admin), within 300 lines and 10 files. Exclude tests, documentation and generated files. Plan limit 200 lines. No split or placeholders expected.

## Follow-ups

- api-read (06) adds scoped reads, seed-demo (08) supplies fixtures, api-identity (09) verifies owners and deployment (20) verifies live configuration and rules.

## Open questions

- None
