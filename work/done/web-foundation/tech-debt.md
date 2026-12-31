---
task: web-foundation
artifact: tech-debt
---

# Tech debt: web-foundation

| ID | Location | Description | Kind | Removed by | Status |
| --- | --- | --- | --- | --- | --- |
| TD-web-foundation-1 | web/package-lock.json | npm audit reports five moderate findings through @vue/test-utils → js-beautify (glob and minimatch). The suggested forced downgrade to 2.4.11 violates the approved range. | limitation | Update when compatible patched dependencies resolve and verify npm audit and Vitest | open |
