# FiscalDesk

FiscalDesk is a web application in development for individual investors in Romania as part of the PWCC course. It will help users organize investment accounts and transactions, review annual totals by currency and operation, and prepare records for ANAF Form 212. Calculating final tax liability and filing returns are outside the planned scope.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| No application features yet | No running UI or API | Planning |

The repository contains the development workflow and initial documentation. The [roadmap](docs/ROADMAP.md) separates core features from optional extensions. The [architecture](docs/ARCHITECTURE.md) describes proposed behavior and trade-offs.

## Requirements

- Git, GitHub CLI and a coding agent that supports repository skills.
- Node.js 24.24.0 via NVM, with bundled npm. Use Bash in Ubuntu WSL for project commands. The editor can run on Windows.
- Planned stack: JavaScript, Express 5, Firebase Admin, Firestore, Firebase Authentication, Vue 3, Vite, Vue Router and Pinia.

## Setup

From the repository root in WSL with NVM loaded, run `nvm use` and check `node --version` against `.nvmrc`. This selects an installed runtime. No application packages or lockfiles exist yet.

## Configuration

| Setting | Meaning | Planned default |
| --- | --- | --- |
| PORT | Express development port | 3000 |
| Vite development server | Browser entry point | http://localhost:5173 |
| /api | Same-origin request prefix | Removed before Express |

Firebase is not configured. Keep secrets outside Git and out of frontend builds. Use fictional examples only, including in screenshots, test reports and any future `.env.example`.

## Run

Unavailable until the corresponding projects and scripts exist. Planned commands in separate WSL terminals are `npm --prefix api run dev` and `npm --prefix web run dev`. See [routing](docs/ARCHITECTURE.md#main-flow).

## Test

Unavailable. The planned commands are `npm --prefix api test` (node:test) and `npm --prefix web test` (Vitest in run mode). The first manual demonstration will use two fictional users to check data isolation alongside normal CRUD, filters and totals.

## Development workflow

Follow the [individual assignment](https://mihai-gheorghe.gitbook.io/tic/evaluation/individual-assignment) and [seminar](https://mihai-gheorghe.gitbook.io/pwcc-suport-seminar/dezvoltare-cu-coding-agents). The [eight skills](.agents/README.md) come from [the instructor's workflow at 53920d4](https://github.com/or-mihai-or-gheorghe/agent-assisted-development-workflow/tree/53920d40bc23a61eabb99ea42d72c2e08f0368d6).

The student supplies `AGENTS.md` and `docs/standards/` before the first task. Use one conversation per phase and one branch and pull request per task. Keep active records in `work/<slug>/` and completed records in `work/done/<slug>/`. The student confirms scope, reads the plan, critique and review, and personally merges after documentation and verification.
