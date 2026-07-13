# Demo Script — LogiPulse Analytics (15–20 min)

MSSE Capstone — Quantic School of Business and Technology

**Delivery scope:** NorthLine Logistics seed on production. No Snowflake / Snowsight.

## Prerequisites

- App at [https://logipulse-analytics.onrender.com](https://logipulse-analytics.onrender.com)
- Superadmin: `VITE_SUPERADMIN_EMAIL`
- Analyst user assigned to **NorthLine Logistics** (modules: FIN, LGL, DPM, ia, integraciones)
- `GEMINI_API_KEY` in Supabase Edge Functions
- Solo delivery: you on camera + government ID — see [RECORDING.md](./RECORDING.md)

---

## Script

### 0:00 – 0:30 — ID and intro

1. Show government ID to camera
2. Introduce LogiPulse as an **AI system**: SPA + Gemini + operational snapshot (`aiContextBuilder`) + multi-tenant RLS

### 0:30 – 3:00 — Admin and multi-tenancy

1. Login **superadmin**
2. **Admin → Companies** — NorthLine Logistics, enabled modules
3. **Admin → Users** — analyst demo user
4. Mention: Edge Functions + RLS; secrets never in the client bundle

### 3:00 – 7:00 — Control Tower + Freight

1. Logout → login **NorthLine analyst**
2. Sidebar: 6 modules
3. **Control Tower** — OTD KPIs, cost/mile, at-risk shipments, trend chart
4. **Freight Audit** — carrier scorecards, invoice discrepancies

### 7:00 – 10:00 — Risk + Data Pipeline

1. **Risk & Compliance** — weather/customs/port alerts; **filter by alert type**
2. **Data Pipeline** — EDI/TMS health metrics
3. Data origin: SQL demo seed — [DATA.md](./DATA.md)

### 10:00 – 14:00 — LogiPulse AI (3 distinct prompts)

1. **LogiPulse AI** — context panel; save context if needed
2. **Prompt 1:** *"Summarize at-risk shipments and root causes"*
3. **Prompt 2:** *"What is the customs impact on Laredo lanes this week?"*
4. **Prompt 3:** *"If OTD drops below 90%, what actions should operations take?"*
5. Mention: Gemini via `ai-gemini`, three-layer prompt (static + tenant + live snapshot)

### 14:00 – 17:00 — Integrations + architecture

1. **Integrations** — TMS, WMS, EDI mock credentials
2. Stack: React 19, Vite, Tailwind, Supabase, recharts
3. Tests: Vitest + Playwright, CI GitHub Actions
4. Deploy URL + GitHub repo

### 17:00 – 20:00 — Wrap-up

- Design doc: `docs/DESIGN_AND_TESTING.md`
- User stories: `docs/USER_STORIES.md`
- Task board: GitHub Projects URL in README
- Submission: `docs/SUBMISSION.md`

---

## Pre-recording checklist

- [ ] NorthLine visible in Admin
- [ ] Analyst sees data in all modules
- [ ] AI chat responds
- [ ] Hard refresh Render (`Ctrl+Shift+R`)
- [ ] Recording URL pasted in `docs/SUBMISSION.md`
