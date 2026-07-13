# LogiPulse Analytics — Design & Testing Document

MSSE Capstone — Quantic School of Business and Technology

## 1. Architecture Overview

LogiPulse Analytics is a **modular logistics SPA** backed by **Supabase BaaS**.

```mermaid
flowchart LR
  Browser[React SPA] --> Auth[Supabase Auth JWT]
  Browser --> RLS[PostgREST + RLS]
  Browser --> Edge[Edge Functions]
  Edge --> Gemini[Google Gemini API]
  Edge --> DB[(PostgreSQL)]
  RLS --> DB
```

### Patterns Used

| Pattern | Application | Rationale |
|---------|-------------|-----------|
| **BaaS / Serverless** | Supabase Auth, DB, Edge Functions | Rapid delivery, RLS-native multi-tenancy |
| **Modular SPA** | Route-per-module, `modules.js` catalog | Logistics domains only |
| **Repository (Storage layer)** | `src/lib/*Storage.js` | Decouples UI from PostgREST |
| **Guard-based routing** | `ProtectedRoute`, `AdminRoute` | Auth without server sessions |
| **Edge Function proxy** | `ai-gemini`, admin CRUD | Secrets never in client bundle |
| **RAG-lite prompt layering** | `aiContextBuilder.js` + `contexto_ia` | Operational AI without vector DB |

## 2. Module Architecture

| Module | Route | Storage | DB Tables |
|--------|-------|---------|-----------|
| Control Tower | `/dashboard` | `towerStorage.js` | `shipments` |
| Freight Audit | `/fin` | `freightStorage.js` | `carriers`, `freight_invoices` |
| Risk & Compliance | `/lgl` | `complianceStorage.js` | `route_alerts` |
| Data Pipeline | `/pipeline` | `pipelineStorage.js` | `edi_ingest_logs` |
| LogiPulse AI | `/ia` | `ai.js` + `aiContextBuilder.js` | `empresas.contexto_ia`, ops tables |
| Integrations | `/integraciones` | `integrationsStorage.js` | `empresa_integraciones` |

**Data architecture:** Operational tables are **read-only in the UI**. Data enters via SQL migrations/seeds, **Snowflake sync**, or manual INSERT. See [DATA.md](./DATA.md).

### Enterprise data lineage (initiative)

```mermaid
flowchart LR
  Redwood[(Snowflake Redwood)]
  Personal[(Personal Snowflake)]
  SB[(Supabase)]
  Redwood -->|snowflake:etl| Personal
  Personal -->|snowflake:sync| SB
```

Migrations: `20260608000000_logistics_modules.sql`, `20260608010000_logistics_demo_seed.sql`, `20260609000000_enable_ia_integraciones_modules.sql`, `20260610000000_northline_contexto_ia_seed.sql`, `20260611000000_redwood_logistics_tenant.sql`

Pipeline runbook: [SNOWFLAKE_PIPELINE.md](./SNOWFLAKE_PIPELINE.md)

## 3. LogiPulse AI Architecture

LogiPulse AI is an **AI system** (not a generic chat embed): static instructions + tenant profile + live operational snapshot.

```mermaid
flowchart TB
  subgraph client [React Client]
    LC[LogisticsChat.jsx]
    ACB[aiContextBuilder.js]
    CTX[empresas.contexto_ia]
  end
  subgraph edge [Supabase Edge]
    AG[ai-gemini]
  end
  subgraph data [Tenant Data]
    SH[shipments]
    AL[route_alerts]
    EDI[edi_ingest_logs]
  end
  LC --> ACB
  ACB --> SH
  ACB --> AL
  ACB --> EDI
  LC --> CTX
  LC -->|system prompt| AG
  AG --> Gemini[Google Gemini 2.5 Flash]
```

### Prompt layering

| Layer | Source | Purpose |
|-------|--------|---------|
| **Static** | `BASE_SYSTEM` in `LogisticsChat.jsx` | Role, tone, brevity (≤5 bullets) |
| **Tenant profile** | `withEmpresaContext()` + `contexto_ia` JSON | Fleet, lanes, carriers, compliance |
| **Live snapshot** | `buildOperationalSnapshot()` | KPIs, at-risk shipments, alerts, EDI health (~500 tokens) |

### Edge Function (`ai-gemini`)

- Model: `gemini-2.5-flash`
- `thinkingConfig.thinkingBudget: 0` — prevents thinking tokens from consuming output budget
- `maxOutputTokens: 2048` — full responses for demo
- Returns `finishReason`; appends truncation notice on `MAX_TOKENS`
- Response parsing in `_shared/geminiResponse.ts`; contract-tested via `geminiResponseParser.test.js`
- Secret: `GEMINI_API_KEY` ([Google AI Studio](https://aistudio.google.com))

## 4. Deployment Options & Cost Implications

| Tier | Platform | Cost (typical) | Limits | Capstone fit |
|------|----------|----------------|--------|--------------|
| **Free** | Render Static Site | $0/mo | 100 GB bandwidth, cold starts N/A (static) | ✅ Demo + grader access |
| **Free** | Supabase | $0/mo | 500 MB DB, 50K MAU, 500K Edge invocations | ✅ NorthLine seed + AI chat |
| **Paid** | Render | ~$7+/mo | Custom domains, more bandwidth | Optional for production |
| **Paid** | Supabase Pro | ~$25/mo | Backups, more DB, higher Edge limits | Optional if demo traffic grows |
| **Free tier** | Google AI Studio (Gemini) | $0 | ~20 RPD on 2.5 Flash (varies) | ✅ Demo; link billing if quota hit |

**Recommendation for Capstone:** Render free static + Supabase free + Gemini free tier. Total **$0** for demo; upgrade only if traffic or AI quota exceeds limits.

See [DEPLOY.md](./DEPLOY.md) for Render env vars and verification checklist.

## 5. Security Design

- JWT sessions via Supabase Auth
- RLS: `is_superadmin()` OR `empresa_id = current_user_empresa_id()`
- Admin CRUD via Edge Functions with service role
- AI API key stored only in Edge Function secrets

## 6. Testing Strategy

### Test matrix (user story → test)

| User story | Unit | E2E | Manual |
|------------|------|-----|--------|
| Analyst logs in | — | `auth.spec.js` | Demo script |
| Control Tower KPIs | `towerStorage.test.js` | `modules.spec.js` | NorthLine data |
| Freight / Compliance / Pipeline load | `formatters.test.js` | `modules.spec.js` (sidebar) | Demo script |
| AI chat with tenant context | `aiContextBuilder.test.js`, `claude.test.js`, `geminiResponseParser.test.js` | `modules.spec.js` (/ia load) | Live Gemini call |
| Snowflake enterprise sync | — | — | `snowflake:etl` + `snowflake:sync` |
| Admin CRUD | `modules.test.js` | — | Superadmin path |
| Multi-tenant isolation | — | — | RLS + two tenants |

### Implemented

| Type | Tool | Files |
|------|------|-------|
| Unit | Vitest | `modules.test.js`, `formatters.test.js`, `claude.test.js`, `towerStorage.test.js`, `aiContextBuilder.test.js`, `geminiResponseParser.test.js` |
| E2E | Playwright | `e2e/auth.spec.js`, `e2e/modules.spec.js` |
| CI | GitHub Actions | lint + test + build + e2e |

**E2E module smoke:** Set `E2E_DEMO_EMAIL` and `E2E_DEMO_PASSWORD` (NorthLine analyst) in CI secrets or local env. Tests skip gracefully when unset.

```bash
npm test
npm run test:e2e
npm run lint
npm run build
```

## 7. Sprint Mapping

| Sprint | Focus | Status |
|--------|-------|--------|
| Sprint 1 | Rebrand + greenfield setup | Done |
| Sprint 2 | Redesign + logistics modules + tests | Done |
| Sprint 3 | AI chat + data docs + deploy prep | Done |
| Sprint 4 | Gemini fix, operational snapshot, Snowflake pipeline, rubric 5/5 docs | Done |

## 8. Rubric Alignment

| Requirement | Status |
|-------------|--------|
| Documented repo | Done |
| Deploy link | [logipulse-analytics.onrender.com](https://logipulse-analytics.onrender.com) |
| Task board | GitHub Projects URL in README + `docs/TRELLO.md` |
| User stories | `docs/USER_STORIES.md` |
| Snowflake pipeline | `docs/SNOWFLAKE_PIPELINE.md` |
| Submission checklist | `docs/SUBMISSION.md` |
| CI/CD with tests | Done |
| Automated tests | Unit + E2E |
| Design doc (patterns, deployment costs, testing) | This file |
| AI engineering techniques | Section 3 |
| Data documentation | [DATA.md](./DATA.md) |
| Demo script | [DEMO_SCRIPT.md](./DEMO_SCRIPT.md) |
