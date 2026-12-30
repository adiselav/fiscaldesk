# Frontend standards

Scope: Vue 3 views, state and API access. Cite rule IDs (`FE-<n>`) in plans, critiques and reviews.

## FE-1. Use the Composition API, Vue Router and Pinia

Keep unsaved edits local so cancelling a form cannot change a shared record. Use Pinia for state shared across screens and Vue Router for navigation. Clear private state on sign-out and ignore late responses from the previous session.

```text
View: Conturi → Editează contul
Local state: draft name and validation errors
Pinia: signed-in user and authentication readiness
Cancel: discard the draft and keep the original account name
```

Source: [PWCC Vue projects](https://mihai-gheorghe.gitbook.io/tic/advanced-vuejs/vite) and [Architecture](../ARCHITECTURE.md)

## FE-2. Send relative /api requests through the Vite development proxy

Strip the prefix once and preserve the query string so Express receives its documented routes. Check the HTTP status before displaying success. Preserve input on failure and show field errors in Romanian.

```text
Browser: GET /api/transactions?year=2025 -> Express: GET /transactions?year=2025
Browser: PUT /api/accounts/a1 with all editable fields -> Express: PUT /accounts/a1
400 for an empty name -> show “Introdu numele contului.” next to the field.
```

Source: [Architecture](../ARCHITECTURE.md)
