# Security standards

Scope: authentication, authorization and service configuration. Cite rule IDs (`SEC-<n>`) in plans, critiques and reviews.

## SEC-1. Verify Firebase ID tokens and enforce ownership in Express

After email and password sign-in, send the ID token as a bearer token. Derive the UID from the verified token on every protected request. Filter queries by UID and check each record and linked account because Admin SDK access bypasses client rules.

```text
Missing or invalid token -> 401
Valid token for A, requested record belongs to B or is absent -> 404
Client supplies userId in an otherwise valid create request -> 400
Valid token for A, list request -> only records owned by A
```

Source: [PWCC authentication](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/backend-in-javascript/autentificare) and [Architecture](../ARCHITECTURE.md)

## SEC-2. Keep Firebase Admin and its credentials on the backend

The browser signs in with Firebase Authentication and uses Express for application data. Deny direct Firestore access from the browser. Keep secrets outside Git and client bundles. Never log tokens or financial payloads.

```text
API environment: GOOGLE_APPLICATION_CREDENTIALS points to a file outside Git.
Web environment: never place a private key in a VITE_ variable.
Missing credentials: fail closed.
Billing requested: stop and obtain explicit approval before enabling the service.
```

Source: [Project instructions](../../AGENTS.md) and [Architecture](../ARCHITECTURE.md)
