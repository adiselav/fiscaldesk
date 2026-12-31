# Tech debt

Record open shortcuts and accepted review findings. Match each placeholder to its TODO identifier and name the task that will remove it. Planned features alone are not debt.

| ID | Location | Description | Removed by | Status |
| --- | --- | --- | --- | --- |
| TD-web-foundation-1 | `web/package-lock.json` | Development-only audit findings under `@vue/test-utils` → `js-beautify`. [Review F1](../work/done/web-foundation/review.md) (TD-web-foundation-F1) tracks the same limitation. | Refresh the lockfile when compatible patches resolve, then verify npm audit and Vitest. | open |

### TD-web-foundation-1

Development and review recorded five moderate package entries. Review identified three underlying advisories. Patched glob and minimatch releases fell outside the transitive ranges, and the proposed forced downgrade to Vue Test Utils 2.4.11 violated `^2.6.0`.

[Testing](../work/done/web-foundation/test-report.md) later reported four moderate entries (glob, minimatch, editorconfig and js-beautify) and two additional glob advisories (GHSA-ph72-6qx5-m2gq and GHSA-w4g8-mp59-hhc3). Compatibility of the later `npm audit fix` suggestion remains unverified. No fix or override was applied. Web `npm audit --omit=dev` and API installation each reported zero vulnerabilities.

The [web-router review](../work/done/web-router/review.md) found no new debt or placeholders. The same four development entries remain open.
