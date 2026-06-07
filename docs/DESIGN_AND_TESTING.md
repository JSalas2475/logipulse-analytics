# LogiPulse Analytics — Design & Testing Document

MSSE Capstone — Quantic School of Business and Technology

## 1. Architecture Overview

LogiPulse Analytics is a **modular SPA** backed by **Supabase BaaS**:

```mermaid
flowchart LR
  Browser[React SPA] --> Auth[Supabase Auth JWT]
  Browser --> RLS[PostgREST + RLS]
  Browser --> Edge[Edge Functions]
  Edge --> Claude[Anthropic Claude API]
  Edge --> DB[(PostgreSQL)]
  RLS --> DB
```

### Patterns Used

| Pattern | Application | Rationale |
|---------|-------------|-----------|
| **BaaS / Serverless** | Supabase Auth, DB, Edge Functions | Rapid delivery, RLS-native multi-tenancy, no custom server ops |
| **Modular SPA** | Route-per-module, `modules.js` catalog | Independent feature areas aligned to logistics domains |
| **Repository (Storage layer)** | `src/lib/*Storage.js` | Decouples UI from PostgREST queries |
| **Guard-based routing** | `ProtectedRoute`, `AdminRoute` | Auth enforcement without server sessions |
| **Edge Function proxy** | `ai-claude`, admin CRUD | Secrets never exposed to browser bundle |

### Technology Choices

- **React 19 + Vite**: Fast HMR, modern concurrent features
- **Tailwind + CSS tokens**: Themeable light/dark operational UI
- **Supabase RLS**: Multi-tenant isolation by `empresa_id`
- **Claude AI**: Logistics insights, NL queries on KPIs (Fase 3)

### Deployment (Recommended)

| Option | Cost | Notes |
|--------|------|-------|
| **Render Static Site** | Free tier | SPA from `dist/`, env vars for Supabase |
| **Railway** | Free tier limited | Alternative static hosting |
| **Supabase** | Free tier | DB, Auth, Edge Functions |

## 2. Module Architecture (Fase 2 Plan)

| Module | Route | Storage | DB Tables |
|--------|-------|---------|-----------|
| Control Tower | `/dashboard` | `towerStorage.js` | `shipments` |
| Freight Audit | `/fin` | `freightStorage.js` | `carriers`, `freight_invoices` |
| Risk & Compliance | `/lgl` | `complianceStorage.js` | `route_alerts` |
| Data Pipeline | `/pipeline` | `pipelineStorage.js` | `edi_ingest_logs` |

## 3. Security Design

- JWT sessions via Supabase Auth (`sb-user-auth` storage key)
- RLS policies: `is_superadmin()`, `current_user_empresa_id()`
- Admin operations via Edge Functions with `service_role`
- CSP headers in `public/_headers`

## 4. Testing Strategy

### Fase 1 (Current)

- Manual smoke: login, logout, navigation, theme toggle
- `npm run lint` — ESLint static analysis
- `npm run build` — production build verification
- GitHub Actions CI: lint + build on push/PR

### Fase 2 (Planned)

| Type | Tool | Scope |
|------|------|-------|
| Unit | Vitest | Storage layers, `getModulesForSession`, guards |
| Component | React Testing Library | KPICard, Login form validation |
| E2E | Playwright | Login flow, module navigation |
| CI gate | GitHub Actions | Block merge on test failure |

### Fase 3 (AI)

- Integration tests for `ai-claude` Edge Function (mocked Anthropic)
- Prompt regression tests for logistics context

## 5. Sprint Mapping

| Sprint | Focus | Status |
|--------|-------|--------|
| Sprint 1 | Rebrand + cleanup + arch scaffold | In progress |
| Sprint 2 | Module implementation + DB migrations | Planned |
| Sprint 3 | AI features + tests + deploy + demo | Planned |

## 6. Gap Analysis vs Rubric (Target: 5)

| Requirement | Status | Action |
|-------------|--------|--------|
| Documented repo | Done (Fase 1) | Maintain README + this doc |
| Deploy link | Pending | Fase 2 — Render/Railway |
| Task board | Outline in TRELLO.md | Create live Trello board |
| CI/CD | ci.yml added | Add tests in Fase 2 |
| Automated tests | Pending | Vitest + Playwright Fase 2 |
| AI system | Partial (`ai-claude`) | Expand logistics prompts Fase 3 |
| Demo recording | Pending | Fase 3 |
