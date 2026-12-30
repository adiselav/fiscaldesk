# AGENTS.md

Instructions for coding agents working in FiscalDesk.

## Project

FiscalDesk helps individual investors in Romania track investment accounts and transactions. It groups annual totals by currency and transaction type so users can prepare their records for ANAF Form 212. It does not calculate final tax liability or submit tax returns.

Read `README.md` and `docs/ARCHITECTURE.md` first. Write code, comments, documentation and commit messages in English. Use Romanian for all user-facing text, including labels, validation messages and errors.

Use JavaScript only. The Vue 3 client uses Vite, Vue Router, Pinia and the Composition API. Vite strips `/api` before forwarding requests to Express 5 (ES modules). Only the backend uses Firebase Admin to access Firestore and verify Firebase Authentication ID tokens. Sign in with email and password.

Implement full CRUD for Accounts and Transactions. PUT replaces the complete editable state. Store amounts in integer minor units and keep RON, EUR and USD separate.

## Commands

Run `nvm use` from the repository root in Ubuntu WSL. The commands below are planned. Use only commands supported by the current package scripts and lockfiles. Report unavailable checks explicitly.

| Name | Command | Notes |
| --- | --- | --- |
| install | `npm --prefix api ci` and `npm --prefix web ci` | For each existing package on checkout or dependency changes |
| build | `npm --prefix web run build` | Vite only, no API build |
| test | `npm --prefix api test` and `npm --prefix web test` | node:test and Vitest in non-interactive mode |
| lint | `npm --prefix api run lint` and `npm --prefix web run lint` | ESLint must report zero errors and zero warnings |
| start | `npm --prefix api run dev` and `npm --prefix web run dev` | Separate terminals, Express on 3000 and Vite on 5173 |

Use ESLint as a development dependency in each package. Configure each lint script with `--max-warnings 0` when the package is set up.

Keep configuration in the local environment. Never commit credentials, private notes, dependencies or build output. Commit package lockfiles. Obtain explicit approval before enabling any service with billing.

## Git

- Base branch is `main` (`<base>`). Use one branch and one pull request per task.
- Follow Conventional Commits 1.0.0 and `docs/standards/git.md`. Preserve every prescribed workflow message exactly, including `docs(<slug>): …`.

## Project documents

| Document | Content | Written by |
| --- | --- | --- |
| `README.md` | Features, setup, run and test instructions | task-doc-updates |
| `docs/ARCHITECTURE.md` | Components, data and decisions | task-doc-updates |
| `docs/ROADMAP.md` | 20 approved tasks and their status | task-doc-updates |
| `docs/TECH_DEBT.md` | Outstanding compromises | task-doc-updates |
| `docs/KNOWN_ISSUES.md` | Known defects | task-doc-updates |
| `AGENTS.md` and `docs/standards/` | Project instructions and rule IDs | Student |

## Workflow

Each phase runs in a fresh conversation using its instructions in `.agents/skills/`. Scoping chooses a kebab-case slug for the branch and `work/<slug>/`. Keep workflow evidence and technical documentation versioned. Keep personal materials exclusively in `.private/` or conversation.

| # | Skill | Reads | Writes | Continue when |
| --- | --- | --- | --- | --- |
| 1 | task-scoping | User request, project documents, web | scope.md | Student confirms scope |
| 2 | task-planning | Scope, critique, documents, code | plan.md | Plan ready |
| 3 | task-plan-critique | Plan, scope, documents, code | critique.md | approved |
| 4 | task-development | Approved plan, findings | Code, tests, dev-log.md, tech-debt.md | Tests pass |
| 5 | task-code-review | Diff, plan, development log, debt | review.md | approved |
| 6 | task-testing | Scope, plan, running software | test-report.md | pass |
| 7 | task-gitops | Task files, Git | pr.md, pushed branch, pull request | Branch pushed |
| 8 | task-doc-updates | Task files, project documents | Updated documents, docs-update.md, archive in `work/done/<slug>/` | Student merges |

Return a critique requesting changes to planning. Return a review requesting changes or a failed test to development, then repeat review and testing.

## Rules for every phase

1. Read this file, the current skill and only its listed inputs. Run one phase per session.
2. After scoping, use the current branch name as the slug. Stop on the base branch or if the task directory is missing. Ask for the correct branch. Reopen archived work only on request by moving it back with Git and committing the move.
3. Use the skill templates in `assets/`, retain frontmatter and respect phase ownership of files.
4. Check preconditions before starting. Report any unmet condition and stop.
5. Ask about missing requirements instead of inventing them.
6. Add each phase output explicitly and commit on the task branch. Only task-gitops and task-doc-updates push. The student reviews and merges the PR with history preserved.
7. Keep scope to about one page and plan to at most 200 lines. Avoid duplicated text except in the standalone PR description.
8. Check proportionally. Do not repeat passing checks without changes, run mutation tests or prototype planned code.
9. End with `Next: <skill>` where applicable.

## Increment budget

Keep frontend and backend in separate, independently testable tasks. Existing tests must still pass.

- Across the whole task, change at most 300 production lines in at most 10 production files. Exclude tests, documentation and generated files such as lockfiles.
- Add at most one runtime dependency per task. Development tools are excluded.
- Test each requirement's success path and each error case protecting security or data.
- Split oversized work before implementation. Consult the student before revising the approved roadmap. Mark explicit placeholders with `TODO(TD-<slug>-<n>)` and record them in `work/<slug>/tech-debt.md`.
