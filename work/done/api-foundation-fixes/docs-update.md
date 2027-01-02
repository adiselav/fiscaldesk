---
task: api-foundation-fixes
artifact: docs-update
pr: https://github.com/adiselav/fiscaldesk/pull/6
---

# Documentation update: api-foundation-fixes

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | Added both 415 remedies, curl probes, offline proxy behavior and regression totals. | `pr.md`, `test-report.md` |
| `docs/ARCHITECTURE.md` | Recorded parser matching and offline isolation in D17 and D18. Production Firestore checks remain unchanged. | `plan.md`, `review.md` |
| `docs/ROADMAP.md` | Closed the correction separately under PR #6. Tasks 01-20 retain their numbers and status. No follow-ups. | `scope.md`, `plan.md`, `pr.md` |
| `docs/TECH_DEBT.md` | Unchanged. No new or resolved debt. TD-web-foundation-1 remains open. | `tech-debt.md`, `review.md` |
| `docs/KNOWN_ISSUES.md` | Recorded npm warnings as KI-api-foundation-fixes-1. | `test-report.md` |

## Proposed standards changes

- None

The task files move to `work/done/api-foundation-fixes/` in the same commit.
