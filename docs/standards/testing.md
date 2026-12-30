# Testing standards

Scope: automated checks and evidence for each task. Cite rule IDs (`TEST-<n>`) in plans, critiques and reviews.

## TEST-1. Use node:test for the API and Vitest for Vue

Run each suite once without interactive prompts so its exit status can be checked. Test HTTP behavior in the API task and user-visible outcomes in the separate frontend task. Use isolated synthetic data.

```text
npm --prefix api test    # Linked account deletion returns 409 and preserves both records.
npm --prefix web test    # A simulated 409 keeps the account visible and explains the conflict in Romanian.
```

Source: [Project instructions](../../AGENTS.md) and [PWCC assignment](https://mihai-gheorghe.gitbook.io/tic/evaluation/individual-assignment)

## TEST-2. Cover success and every failure that protects security or data

Map each requirement to a successful outcome and each relevant security or integrity risk to a failing request. Check stored data as well as status codes because a rejected write must leave the original record intact.

```text
Given an account owned by A with a description, reset the fixture before each case.
A sends a complete PUT without a description -> 200, description cleared, owner unchanged.
A omits a required field -> 400, original record unchanged.
B sends a valid PUT for the same ID -> 404, original record unchanged.
An anonymous client sends PUT -> 401, original record unchanged.
```

Source: [PWCC workflow](https://mihai-gheorghe.gitbook.io/pwcc-suport-seminar/dezvoltare-cu-coding-agents) and [Architecture](../ARCHITECTURE.md)
