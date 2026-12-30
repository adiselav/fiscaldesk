# API standards

Scope: Express 5 REST endpoints for Accounts and Transactions. Cite rule IDs (`API-<n>`) in plans, critiques and reviews.

## API-1. Support full CRUD for both resources

Apply the same contract to accounts and transactions so the client can distinguish creation, replacement and deletion. Scope every request to the authenticated owner. Return 409 if an account still has transactions.

```text
Resource: accounts or transactions (Express paths after proxy rewrite)
GET    /{resource}       200 list, possibly empty
GET    /{resource}/{id}  200 record
POST   /{resource}       201 created record
PUT    /{resource}/{id}  200 updated record
DELETE /{resource}/{id}  204 empty response
```

Source: [PWCC REST APIs](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/backend-in-javascript/api-rest) and [Architecture](../ARCHITECTURE.md)

## API-2. Use PUT to replace all editable state

Validate the complete request before writing. Reject missing required, unknown or server-managed fields with 400. Clear omitted optional fields so old values cannot silently reappear. Preserve the ID, owner and creation time.

```text
PUT /accounts/a1 (existing account with a description)
{"name":"Savings","type":"bank","country":"RO","currency":"RON"}
200: the previous description is cleared.

PUT /accounts/a1
{"name":"Savings"}
400: required fields are missing. The stored account is unchanged.
```

Source: [Architecture](../ARCHITECTURE.md) and [RFC 9110, PUT](https://www.rfc-editor.org/rfc/rfc9110#section-9.3.4)
