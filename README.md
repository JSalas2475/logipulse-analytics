# LogiPulse Analytics

Supply Chain BI & Operations Hub — modular platform for operational intelligence and supply chain optimization.

**MSSE Capstone Project** — Quantic School of Business and Technology

## Stack

- **Frontend**: React 19 + Vite 8 + Tailwind 3 + IBM Plex Sans + recharts
- **Backend**: Supabase (Postgres + Auth + Edge Functions)
- **AI**: Google Gemini via Edge Function `ai-gemini` + logistics chat at `/ia`
- **Deploy**: [Render](https://render.com) static site — see [docs/DEPLOY.md](./docs/DEPLOY.md)

## Modules

| Module | Route | Description |
|--------|------|-------------|
| Control Tower | `/dashboard` | OTD KPIs, cost/mile, at-risk shipments |
| Freight Audit | `/fin` | Carrier scorecards + invoice audit |
| Risk & Compliance | `/lgl` | Weather, customs, port alerts |
| Data Pipeline | `/pipeline` | EDI ingest health |
| LogiPulse AI | `/ia` | Context + Gemini assistant |
| Integrations | `/integraciones` | TMS, WMS, EDI, ERP |

## Quick start

```powershell
npm.cmd install
copy .env.example .env.local
npm.cmd run db:push
npm.cmd run functions:deploy
npm.cmd run dev
```

See **[ONBOARDING.md](./ONBOARDING.md)** for greenfield Supabase setup.

## Demo path

1. `npm run db:push` — seed **NorthLine Logistics** + demo data
2. Login superadmin → verify NorthLine in Admin (or create analyst)
3. Create analyst user assigned to NorthLine (modules: FIN, LGL, DPM, ia, integraciones)
4. Login as analyst → full sidebar → Control Tower → AI chat

**Data source:** [docs/DATA.md](./docs/DATA.md)

## Deploy (Render)

Full guide: **[docs/DEPLOY.md](./docs/DEPLOY.md)**

**Production URL:** https://logipulse-analytics.onrender.com

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm test` | Vitest (unit) |
| `npm run test:e2e` | Playwright E2E |
| `npm run lint` | ESLint |
| `npm run db:push` | Supabase migrations |
| `npm run functions:deploy` | Edge Functions admin + ai-gemini |
| `npm run snowflake:etl` | Redwood Snowflake → personal warehouse |
| `npm run snowflake:sync` | Personal Snowflake → Supabase ops tables |

## Capstone deliverables

| Deliverable | Location |
|-------------|----------|
| Repository | [github.com/JSalas2475/logipulse-analytics](https://github.com/JSalas2475/logipulse-analytics) + invite `quantic-grader` ([SUBMISSION.md](./docs/SUBMISSION.md)) |
| Deploy | [https://logipulse-analytics.onrender.com](https://logipulse-analytics.onrender.com) |
| Task board (GitHub Projects) | [github.com/users/JSalas2475/projects/1](https://github.com/users/JSalas2475/projects/1) — setup: [docs/TRELLO_SETUP.md](./docs/TRELLO_SETUP.md) |
| User stories | [docs/USER_STORIES.md](./docs/USER_STORIES.md) |
| Data guide | [docs/DATA.md](./docs/DATA.md) |
| Snowflake pipeline | [docs/SNOWFLAKE_PIPELINE.md](./docs/SNOWFLAKE_PIPELINE.md) |
| Demo script | [docs/DEMO_SCRIPT.md](./docs/DEMO_SCRIPT.md) |
| Recording guide | [docs/RECORDING.md](./docs/RECORDING.md) |
| Submission checklist (Quantic links) | [docs/SUBMISSION.md](./docs/SUBMISSION.md) |
| CI secrets | [docs/GITHUB_SECRETS.md](./docs/GITHUB_SECRETS.md) |
| Design & Testing | [docs/DESIGN_AND_TESTING.md](./docs/DESIGN_AND_TESTING.md) |
| Task board (markdown) | [docs/TRELLO.md](./docs/TRELLO.md) |

## License

Academic MSSE Capstone project — independent product **LogiPulse Analytics**.
