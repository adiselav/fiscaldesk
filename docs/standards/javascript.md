# JavaScript standards

Scope: source language and module boundaries. Cite rule IDs (`JS-<n>`) in plans, critiques and reviews.

## JS-1. Use JavaScript without TypeScript and use ES modules for Express 5

Use named exports and explicit relative file extensions. This lets Node.js load the same functions in the API and its tests without a compilation step. Keep imports within the current package.

```js
// currency.js
export const currencies = ["RON", "EUR", "USD"]

// validate.js
import { currencies } from "./currency.js"
export const isCurrency = value => currencies.includes(value)
```

Source: [PWCC Node.js](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/backend-in-javascript/nodejs) and [Project instructions](../../AGENTS.md)

## JS-2. Write identifiers and comments in English

Keep API error codes stable when the Romanian interface wording changes. Map each code to a user-facing message in the client so tests and application logic never depend on translated prose.

```js
const messages = {
  INVALID_AMOUNT: "Introdu o sumă mai mare decât zero."
}
```

Source: [Project instructions](../../AGENTS.md)
