---
task: api-foundation-fixes
artifact: critique
round: 1
plan_version: 1
verdict: approved
---

# Plan critique: api-foundation-fixes, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | T1–T3 cover R1–R3, T4–T5 preserve R4, T6–T7 cover R5–R6 and T8–T11 cover R7–R8. |
| One logical increment; existing behavior keeps working | pass | The only production change is in the existing Express error handler. UTF-8 and gzip controls complement existing health, object, array, 102400/102401-byte, 400/413/404/500, logging, late-error and startup tests. |
| Within the increment budget (files, lines, dependencies) | pass | Independent estimate of 14–18 production lines for two constants and two branches in one file, three test or support files and zero dependencies. |
| Testable: essential tests mapped to requirements, commands given | pass | Separate HTTP cases expose both original 500s. Seeded offline entry exposes inherited keys before the fix. Both suite environments and zero-warning lint use existing API scripts. |
| Concise: under about 200 lines, snippets only for critical parts | pass | 157 lines with focused classification and cleanup snippets. |
| Follows `docs/standards/` (rule IDs) | pass | JS-1/2, SEC-2, TEST-1/2 and GIT-1/2. Fixed Romanian messages, synthetic inputs, no secret output and one task branch. |
| Consistent with `docs/ARCHITECTURE.md` | pass | D13 preserves finish logging and the headers-sent guard. D16 retains exact demo settings, production proxy rejection, app ownership and retry. Shared warm integration callers keep their signatures and outer socket guard. |
| No over-engineering | pass | Reuses the HTTP fixture and offline helper. Separate module instances isolate Admin caches after cleanup. No new middleware, routes, services or frontend work. |
| Placeholders recorded, with what removes them | pass | None needed. |
| Snippets correct and secure | pass | Installed body-parser 2.4.0 defines the JSON charset check in `lib/types/json.js` and emits 415 with `charset.unsupported` or `encoding.unsupported` in `lib/read.js`. Strict pairs match both triggers. Status alone, unknown types and wrong statuses retain safe 500s. Exact bodies, route counts and log assertions check disclosure and dispatch. |
| Risks identified | pass | The snapshot precedes deletion of all six keys. Overrides follow cleanup. Serial tests compare absent, empty and populated values and both writers and socket hook after success, throw and rejection. Outer cleanup protects the caller. |

## Required changes

| ID | Plan section | Problem | Required change |
| --- | --- | --- | --- |
| — | — | None | — |

## Suggestions

- Reuse one set of invalid input rows for the cold checks and paired controls. Keep the independent proxy key list in the tests to detect omissions.

## Decision

Approved. Single-proxy checks exercise cold and cached clients under network and output traps. Existing operation-failure tests require one callback entry and sanitized FIRESTORE_UNAVAILABLE for both failure modes. Paired controls rule out inherited proxies masking invalid project or host settings. Development can start. This was a static critique. Regression execution belongs to development.
