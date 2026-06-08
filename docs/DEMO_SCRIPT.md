# Demo Script — LogiPulse Analytics (15–20 min)

MSSE Capstone — Quantic School of Business and Technology

## Prerequisites

- App at [https://logipulse-analytics.onrender.com](https://logipulse-analytics.onrender.com) or localhost
- Superadmin: `VITE_SUPERADMIN_EMAIL`
- Analyst user assigned to **NorthLine Logistics** or **Redwood Logistics** (after Snowflake sync)
- `npm run db:push` applied (demo seed)
- Optional: `npm run snowflake:etl` + `npm run snowflake:sync` for Redwood enterprise data
- `GEMINI_API_KEY` in Supabase Edge Functions (Google AI Studio, free tier)
- Solo delivery: you on camera + government ID at start — see [RECORDING.md](./RECORDING.md)

---

## Script

### 0:00 – 0:30 — ID and intro

1. Show government ID to camera
2. Introduce LogiPulse as an **AI system**: SPA + Gemini + operational snapshot (`aiContextBuilder`)

### 0:30 – 2:30 — Snowflake lineage (optional, recommended for 5/5)

1. Open **Snowsight** on your personal Snowflake account
2. Show schema `LOGIPULSE_CAPSTONE` — tables synced from Redwood read-only warehouse
3. Explain: corporate Snowflake → personal warehouse → Supabase sync → Render (no live SF in demo)

### 2:30 – 5:00 — Admin and multi-tenancy

1. Login **superadmin**
2. **Admin → Companies** — NorthLine and/or Redwood Logistics, enabled modules
3. **Admin → Users** — analyst demo user
4. Mention: Edge Functions + RLS; credentials never in the client bundle

### 5:00 – 8:00 — Control Tower + Freight

1. Logout → login **analyst**
2. Sidebar: 6 modules (Control Tower, Freight, Risk, Pipeline, AI, Integrations)
3. **Control Tower** — OTD KPIs, cost/mile, at-risk shipments, trend chart
4. **Freight Audit** — carrier scorecards, invoice discrepancies

### 8:00 – 10:00 — Risk + Data Pipeline

1. **Risk & Compliance** — weather/customs/port alerts; **filter by alert type** (input range)
2. **Data Pipeline** — EDI/TMS health metrics; point to `source: snowflake-personal` log if synced
3. Data lineage: [DATA.md](./DATA.md) + [SNOWFLAKE_PIPELINE.md](./SNOWFLAKE_PIPELINE.md)

### 10:00 – 13:00 — LogiPulse AI (3 distinct prompts)

1. **LogiPulse AI** — context panel (fleet, lanes, carriers); save context
2. **Prompt 1:** *"Summarize at-risk shipments and root causes"*
3. **Prompt 2:** *"What is the customs impact on Laredo lanes this week?"*
4. **Prompt 3:** *"If OTD drops below 90%, what actions should operations take?"*
5. Mention: Gemini via Edge Function `ai-gemini`, three-layer prompt (static + tenant + live snapshot)

### 13:00 – 15:00 — Integrations + architecture

1. **Integrations** — TMS, WMS, EDI mock credentials
2. Stack: React 19, Vite, Tailwind, Supabase, recharts
3. Tests: Vitest + Playwright, CI GitHub Actions
4. Deploy: https://logipulse-analytics.onrender.com + GitHub repo

### 15:00 – 20:00 — Wrap-up / Q&A style

- Design doc: `docs/DESIGN_AND_TESTING.md`
- User stories: `docs/USER_STORIES.md`
- Task board: Trello URL in README + `docs/TRELLO.md`
- Submission checklist: `docs/SUBMISSION.md`

---

## Pre-recording checklist

- [ ] NorthLine or Redwood visible in Admin
- [ ] Analyst sees data in all modules
- [ ] AI chat responds (API key configured)
- [ ] Production build OK (`npm run build`)
- [ ] Hard refresh Render before recording (`Ctrl+Shift+R`)
- [ ] Recording URL pasted in `docs/SUBMISSION.md`
