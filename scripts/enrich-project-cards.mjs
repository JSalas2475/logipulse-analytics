/**
 * Enrich GitHub Project draft cards with detailed bodies.
 * Usage: node scripts/enrich-project-cards.mjs
 */
import { execFileSync } from 'node:child_process'

const cards = [
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwftA',
    body: `## Sprint 2 | Status: Done

**As** a logistics analyst
**I want** OTD, cost/mile, dwell, and at-risk shipments
**So that** I can monitor transport performance in real time.

### Acceptance
- **Given** analyst on a tenant with shipment data
- **When** open Control Tower (\`/dashboard\`)
- **Then** KPI tiles + at-risk shipments table

### Evidence
- Route: \`/dashboard\` · Storage: \`towerStorage.js\`
- Tests: \`towerStorage.test.js\`, \`e2e/modules.spec.js\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwftM',
    body: `## Sprint 2 | Status: Done

**As** a freight analyst
**I want** carrier scorecards and invoice discrepancies
**So that** I can audit freight spend.

### Acceptance
- **Given** carriers + invoices for my tenant
- **When** open Freight Audit (\`/fin\`)
- **Then** carrier metrics + invoice audit summary

### Evidence
- Route: \`/fin\` · Tables: \`carriers\`, \`freight_invoices\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwftQ',
    body: `## Sprint 2 | Status: Done

**As** an operations manager
**I want** route alerts by type and severity
**So that** I can respond to disruptions and customs delays.

### Acceptance
- **Given** active route alerts
- **When** filter on Risk & Compliance (\`/lgl\`)
- **Then** list updates by alert type (weather/customs/port/strike)

### Evidence
- Route: \`/lgl\` · Table: \`route_alerts\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwftY',
    body: `## Sprint 2 | Status: Done

**As** a data engineer
**I want** EDI ingest health metrics
**So that** I can monitor integration reliability.

### Acceptance
- **Given** EDI ingest logs exist
- **When** open Data Pipeline (\`/pipeline\`)
- **Then** success rate + recent run status

### Evidence
- Route: \`/pipeline\` · Table: \`edi_ingest_logs\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwftc',
    body: `## Sprint 2 | Status: Done

**As** a developer
**I want** idempotent SQL seed for NorthLine Logistics
**So that** demos work without manual data entry.

### Acceptance
- **Given** migrations applied
- **When** \`npm run db:push\`
- **Then** NorthLine has carriers, shipments, alerts, EDI logs

### Evidence
- Migration: \`20260608010000_logistics_demo_seed.sql\`
- Docs: \`docs/DATA.md\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwftk',
    body: `## Sprint 2 | Status: Done

**As** a team
**I want** Vitest, Playwright, and GitHub Actions
**So that** regressions are caught before deploy.

### Acceptance
- **Given** push to \`main\`
- **When** CI runs
- **Then** lint + unit tests + build + e2e execute

### Evidence
- Workflow: \`.github/workflows/ci.yml\`
- ~20 unit tests; Playwright e2e`,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfto',
    body: `## Sprint 2 | Status: Done

**As** a user
**I want** a polished logistics UI (login + shell)
**So that** the Capstone demo looks professional.

### Scope
- Login screen, app shell, sidebar navigation
- IBM Plex Sans + Tailwind design system
- English UI copy for modules

### Evidence
- Pages under \`src/pages/\`, shell layout components`,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfts',
    body: `## Sprint 2 | Status: Done

**As** a product owner
**I want** legacy non-logistics modules removed
**So that** the product is a focused supply-chain BI hub.

### Scope
- Purge unused routes/modules from prior template
- Keep FIN, LGL, DPM, ia, integraciones + Admin

### Evidence
- Catalog: \`src/config/modules.js\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwftw',
    body: `## Sprint 2 | Status: Done

**As** an admin / analyst
**I want** LogiPulse AI context storage + Integrations metadata
**So that** tenants can configure AI context and TMS/WMS/EDI endpoints.

### Acceptance
- Integrations (\`/integraciones\`): store connection metadata per tenant
- AI context stored in \`empresas.contexto_ia\`

### Evidence
- \`integrationsStorage.js\`, \`empresa_integraciones\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwft0',
    body: `## Sprint 3 | Status: Done

**As** a NorthLine analyst
**I want** LogiPulse AI and Integraciones in the sidebar
**So that** I can access all Capstone modules from one navigation.

### Acceptance
- Modules \`ia\` + \`integraciones\` assigned to tenant/users
- Visible in sidebar after analyst login

### Evidence
- Migration: \`20260609000000_enable_ia_integraciones_modules.sql\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwft4',
    body: `## Sprint 3 | Status: Done

**As** a logistics analyst
**I want** a Gemini assistant with tenant context and live KPIs
**So that** I get actionable supply-chain answers.

### Acceptance
- **Given** \`contexto_ia\` + operational data
- **When** send message on \`/ia\`
- **Then** English reply using company context + live snapshot

### Evidence
- Edge: \`ai-gemini\` · Client: \`LogisticsChat.jsx\`, \`aiContextBuilder.js\`
- Tests: \`aiContextBuilder.test.js\`, \`claude.test.js\`, \`geminiResponseParser.test.js\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfuA',
    body: `## Sprint 3 | Status: Done

**As** a grader / teammate
**I want** documentation of where data comes from and how to load more
**So that** demos and onboarding are reproducible.

### Evidence
- \`docs/DATA.md\` — module→table map, NorthLine seed, RLS notes`,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfuE',
    body: `## Sprint 3 | Status: Done

**As** a student
**I want** deploy guide + demo script
**So that** production setup and the 15–20 min recording are repeatable.

### Evidence
- \`docs/DEPLOY.md\`
- \`docs/DEMO_SCRIPT.md\` (NorthLine-only delivery)
- \`docs/RECORDING.md\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfuI',
    body: `## Sprint 3 | Status: Done

**As** a grader
**I want** a public deploy URL
**So that** I can use the app without local setup.

### Acceptance
- Production URL live on Render static site

### Evidence
- https://logipulse-analytics.onrender.com
- \`docs/DEPLOY.md\`, \`render.yaml\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfuM',
    body: `## Sprint 3 | Status: In Progress

**As** a student
**I want** a 15–20 min recording of the deployed system
**So that** I meet the Presentation Rubric.

### Checklist
- [ ] Solo presenter + government ID at start
- [ ] Hard refresh production Render
- [ ] Superadmin → Companies / Users (NorthLine)
- [ ] Analyst → Control Tower, Freight, Risk (filter), Pipeline
- [ ] \`/ia\` — 3 distinct prompts (at-risk, Laredo customs, OTD < 90%)
- [ ] Upload YouTube Unlisted / Drive
- [ ] Paste URL in \`docs/SUBMISSION.md\` + Quantic

### Guides
- \`docs/RECORDING.md\`
- \`docs/DEMO_SCRIPT.md\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfuU',
    body: `## Sprint 4 | Status: Done (docs only — out of delivery scope)

**As** a product owner
**I want** Redwood → personal Snowflake → Supabase sync scripts
**So that** enterprise data initiative is documented for future use.

### Note for this Capstone delivery
Live ETL was **not** run. Demo uses **NorthLine** seed. Initiative shown via AI system engineering instead.

### Evidence
- \`docs/SNOWFLAKE_PIPELINE.md\`
- \`scripts/snowflake/*\`
- \`npm run snowflake:etl\` / \`snowflake:sync\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfuY',
    body: `## Submission | Status: Done

**As** Quantic grading
**I want** read access to the Capstone repo
**So that** graders can review code and docs.

### Evidence
- Collaborator invite sent to \`quantic-grader\` (Read)
- Repo: https://github.com/JSalas2475/logipulse-analytics`,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfug',
    body: `## Submission | Status: Done

**As** a grader
**I want** an accessible agile task board URL
**So that** sprint work is visible without relying only on markdown.

### Evidence
- GitHub Projects: https://github.com/users/JSalas2475/projects/1
- Linked in README + \`docs/SUBMISSION.md\` + \`docs/TRELLO.md\``,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfuo',
    body: `## Sprint 4 | Status: Done

**As** a grader
**I want** Given/When/Then user stories and English DATA/DEMO docs
**So that** acceptance criteria and demo path are clear.

### Evidence
- \`docs/USER_STORIES.md\`
- \`docs/DATA.md\`, \`docs/DEMO_SCRIPT.md\` (English)`,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfus',
    body: `## Sprint 4 | Status: Documented

**As** a developer
**I want** CI secrets for real E2E module smoke
**So that** Playwright tests exercise analyst flows against Supabase.

### Secrets
- \`VITE_SUPABASE_URL\`, \`VITE_SUPABASE_ANON_KEY\`, \`VITE_SUPERADMIN_EMAIL\`
- \`E2E_DEMO_EMAIL\`, \`E2E_DEMO_PASSWORD\`

### Evidence
- \`docs/GITHUB_SECRETS.md\`
- Without secrets, CI still passes with bootstrap smoke`,
  },
  {
    id: 'DI_lAHOBkYXdM4BdOZAzgKwfuw',
    body: `## Sprint 4 | Status: Done

**As** a developer
**I want** a contract test for Gemini response parsing
**So that** truncation / thought-part filtering stays correct.

### Acceptance
- Parser skips \`thought\` parts
- Appends notice on \`MAX_TOKENS\`
- Shared with Edge Function \`_shared/geminiResponse.ts\`

### Evidence
- \`src/lib/geminiResponseParser.js\` + \`.test.js\`
- \`supabase/functions/_shared/geminiResponse.ts\``,
  },
]

for (const card of cards) {
  execFileSync('gh', ['project', 'item-edit', '--id', card.id, '--body', card.body], {
    stdio: 'inherit',
  })
  console.log('Updated', card.id)
}

console.log(`Done — ${cards.length} cards enriched`)
