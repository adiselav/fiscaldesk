---
task: firestore-access
artifact: docs-update
pr: https://github.com/adiselav/fiscaldesk/pull/5
---

# Documentation update: firestore-access

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | Document JDK 25, CLI 16.0.1, the isolated emulator, rules and test results. | plan.md, dev-log.md, test-report.md |
| `docs/ARCHITECTURE.md` | Explain lazy Admin access, app ownership, safe failures and the live access gap. | plan.md, review.md |
| `docs/ROADMAP.md` | Mark 05 done with PR #5. Retain 20 tasks and link follow-ups to 06, 08, 09 and 20. Real Cloud Firestore integration remains unassigned. | scope.md, plan.md, pr.md |
| `docs/TECH_DEBT.md` | Unchanged. No placeholders or accepted debt. TD-web-foundation-1 remains open. | tech-debt.md, review.md |
| `docs/KNOWN_ISSUES.md` | Unchanged. No new issues. KI-web-foundation-1 remains open. | test-report.md |

## Verification history

- [Critique round 2](critique.md) approved plan v2 after round 1 (`fe52b94`). C1 covers proxy rejection before and after initialization. C2 checks callback entry for each failure. C3 requires natural SDK rejection within the 4,633 s watchdog. [Development](dev-log.md) records C4, which disables Hub discovery only in the integration child.
- Review round 1 (`2eb0538`) identified F1. The regression test failed before `26e9c3a` fixed reserved app collisions. [Review round 2](review.md) approved `5c23671`. [Testing](test-report.md) passed R1–R5 at `3f424a5` with no production or test changes since review.

## Proposed standards changes

- None

The task files move to `work/done/firestore-access/` in the same commit.
