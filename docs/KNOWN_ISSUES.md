# Known issues

Record confirmed, unresolved defects from testing.

| ID | Description | Severity | Found in | Status |
| --- | --- | --- | --- | --- |
| KI-web-foundation-1 | Web installation warns about deprecated glob 13.0.7. Testing recorded four moderate audit entries in the test toolchain. [web-router testing](../work/done/web-router/test-report.md) reproduced both warnings. See [TD-web-foundation-1](TECH_DEBT.md#td-web-foundation-1) for audit history and remediation. | Minor (review F1), moderate (npm) | [web-foundation](../work/done/web-foundation/test-report.md) | open |
| KI-api-foundation-fixes-1 | Offline installs warned about deprecated `node-domexception` and `glob` and flagged install scripts for `@firebase/util` and `protobufjs`. No runtime impact was observed during testing. The existing `glob` warning is also tracked in KI-web-foundation-1. | Low | [api-foundation-fixes](../work/done/api-foundation-fixes/test-report.md) | open |
