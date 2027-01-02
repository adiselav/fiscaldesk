---
task: api-foundation-fixes
artifact: pr
branch: api-foundation-fixes
base: main
updated_commit: none
pr: https://github.com/adiselav/fiscaldesk/pull/6
---

# fix(api-foundation-fixes): return specific JSON 415 errors and isolate offline Firestore tests

## Summary

API callers can now distinguish unsupported JSON charsets from unsupported content encodings. Both previously returned HTTP 500.
Offline Firestore tests now exercise the intended validation even when the shell supplies proxy settings.

## Changes

- `api/src/app.js` maps numeric 415 with `charset.unsupported` to `UNSUPPORTED_CHARSET` and with `encoding.unsupported` to `UNSUPPORTED_CONTENT_ENCODING` before routing. Each response has a fixed Romanian message.
- `api/test/app.test.js` verifies zero route entries for these failures, safe 500 responses for partial matches, method/status-only logs and successful UTF-8 and gzip parsing.
- `api/integration/support.js` snapshots the environment and clears six inherited proxy keys only inside offline tests. Explicit proxy injections still reach unchanged production validation.
- `api/test/firestore.test.js` checks restoration of keys, stream writers and the socket hook after success, throw and rejection. Each proxy is rejected individually on cold and cached clients. Each of 52 invalid target cases has a successful corrected control.
- Production changes total 15 added lines in one file. No dependencies changed.

## How to test

From the repository root in Ubuntu WSL, use local HTTP and synthetic callbacks. No emulator or cloud credentials are required.

```bash
nvm use
npm --prefix api ci --include=optional
npm --prefix web ci
(unset HTTP_PROXY HTTPS_PROXY GRPC_PROXY http_proxy https_proxy grpc_proxy && npm --prefix api test)
(
  export HTTP_PROXY=http://127.0.0.1:1 HTTPS_PROXY=http://127.0.0.1:2 GRPC_PROXY=http://127.0.0.1:3
  export http_proxy=http://127.0.0.1:4 https_proxy=http://127.0.0.1:5 grpc_proxy=http://127.0.0.1:6
  npm --prefix api test
)
TZ=Europe/Bucharest npm --prefix web test
npm --prefix api run lint
npm --prefix web run lint
npm --prefix web run build
```

At `d23fe8e`, the API passed 21/21 in each environment and the web suite passed 50/50. Both linters reported zero errors and warnings. The web build passed. The API has no build script. npm reported deprecation and install script warnings with no observed runtime impact.

For a manual check, run `PORT=3101 npm --prefix api run dev` and use another terminal.

```bash
curl -i -H 'Content-Type: application/json; charset=iso-8859-1' -d '{}' http://localhost:3101/missing
curl -i -H 'Content-Type: application/json' -H 'Content-Encoding: x-marker' -d '{}' http://localhost:3101/missing
```

Expect 415 with the charset code first and the encoding code second. Each request logs only `POST 415`. Malformed JSON returns 400. Gzip JSON arrays expanding to 102401 and 102400 bytes return 413 and 404 respectively on this path.

All seven exploratory checks passed, including health routing, environment restoration, twelve proxy rejections with wildcard bypass and recovery after configuration and operation failures. Invalid settings yielded `FIRESTORE_CONFIG` before dispatch. Failing callbacks entered once each and yielded `FIRESTORE_UNAVAILABLE`.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 (plan v1) | approved |
| Code review | `review.md`, round 1 (`95c7f36`) | approved |
| Tests | `test-report.md`, round 1 (`d23fe8e`) | pass |

## Tech debt

- None

## Follow-ups

- None
