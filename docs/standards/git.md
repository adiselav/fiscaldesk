# Git standards

Scope: branches, commits and integration. Cite rule IDs (`GIT-<n>`) in plans, critiques and reviews.

## GIT-1. Use Conventional Commits 1.0.0 and preserve prescribed messages exactly

Describe one change per commit so a reviewer can trace it to a plan step. Use an English subject and keep the exact format a workflow phase requires, substituting only its placeholders.

```text
feat(accounts): reject deletion of an account with transactions
docs(api-foundation): plan critique round 1 (approved)
```

Source: [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) and [critique instructions](../../.agents/skills/task-plan-critique/SKILL.md)

## GIT-2. Keep one branch and one pull request per task

Use the same slug for the branch and its evidence. The student confirms scope, reads the plan, critique and review, then merges into `main` with the commit history intact after the checks pass.

```text
Branch: api-foundation
Scope: work/api-foundation/scope.md
Archive: work/done/api-foundation/
Pull request: api-foundation -> main
```

Source: [PWCC workflow](https://mihai-gheorghe.gitbook.io/pwcc-suport-seminar/dezvoltare-cu-coding-agents) and [Project instructions](../../AGENTS.md)
