# LogiPulse Analytics — Data Guide

Reference for **where data comes from** in the app and **how to add more records**.

## Module → table map

| Module (route) | Storage | Postgres tables |
|----------------|---------|-----------------|
| Control Tower (`/dashboard`) | `src/lib/towerStorage.js` | `shipments` (+ join `carriers`) |
| Freight Audit (`/fin`) | `src/lib/freightStorage.js` | `carriers`, `freight_invoices` |
| Risk & Compliance (`/lgl`) | `src/lib/complianceStorage.js` | `route_alerts` |
| Data Pipeline (`/pipeline`) | `src/lib/pipelineStorage.js` | `edi_ingest_logs` |
| LogiPulse AI (`/ia`) | direct Supabase | `empresas.contexto_ia` (JSON, not operational) |
| Integrations (`/integraciones`) | `src/lib/integrationsStorage.js` | `empresa_integraciones` (credentials, not shipments) |

**Admin** (`/admin/*`) manages `empresas` and `usuarios` via Edge Functions — it does not create shipments or alerts.

---

## Data flow (three layers)

### Layer 1 — Synthetic demo (default)

```
SQL migration seed  →  Postgres (RLS by empresa_id)  →  *Storage.js  →  React pages (read-only)
```

NorthLine Logistics is loaded by `20260608010000_logistics_demo_seed.sql`.

### Layer 2 — Enterprise pipeline (initiative / beyond)

```
Snowflake Redwood (read-only)
        ↓  npm run snowflake:etl
Personal Snowflake (LOGIPULSE_CAPSTONE schema)
        ↓  npm run snowflake:sync
Supabase Postgres (current project — no new Supabase)
        ↓
Render SPA (unchanged VITE_* env)
```

See [SNOWFLAKE_PIPELINE.md](./SNOWFLAKE_PIPELINE.md) for credentials, mapping, and runbook.

Operational modules have **no CRUD forms** in the Capstone scope. The app **reads** and visualizes; data enters via **seed**, **Snowflake sync**, or **SQL**.

---

## Demo seed (NorthLine Logistics)

File: `supabase/migrations/20260608010000_logistics_demo_seed.sql`

When you run `npm run db:push`:

1. Creates **NorthLine Logistics** (Dallas, TX) if missing
2. Modules: FIN, LGL, DPM, ia, integraciones
3. Inserts (if no prior rows):
   - 3 **carriers** (SwiftLine, Gulf Haul, Midwest Express)
   - 7 **shipments** (in_transit, at_risk, delayed, delivered)
   - **freight_invoices** per carrier
   - 4 **route_alerts** (weather, customs, port, strike)
   - 4 **edi_ingest_logs** (EDI-214, EDI-210, TMS-API, WMS-Feed)

The seed is **idempotent**: it does not duplicate if data already exists for that tenant.

---

## Redwood Logistics tenant (post-Snowflake sync)

File: `supabase/migrations/20260611000000_redwood_logistics_tenant.sql`

Creates tenant **Redwood Logistics** and pre-fills `contexto_ia` for LogiPulse AI. Operational rows are upserted by `npm run snowflake:sync` (not by this migration alone).

---

## How to load more data

### 1. Re-apply migrations (greenfield)

```powershell
npm run db:push
```

### 2. Snowflake sync (enterprise)

```powershell
npm run snowflake:etl
npm run snowflake:sync
```

### 3. Supabase SQL Editor

With a superadmin session or a user with `empresa_id`, INSERT directly. Example — new shipment:

```sql
INSERT INTO public.shipments (
  empresa_id, reference, origin_city, dest_city, status,
  cost_per_mile, dwell_hours, on_time
)
SELECT
  e.id, 'SHP-MANUAL001', 'Dallas, TX', 'Memphis, TN', 'in_transit',
  2.25, 8.5, true
FROM public.empresas e
WHERE e.nombre = 'NorthLine Logistics';
```

### 4. New SQL migration

For versioned data in the repo, add a file under `supabase/migrations/` and run `npm run db:push`.

---

## What does NOT feed operational tables

| Screen | What it stores | What it does NOT do |
|--------|----------------|---------------------|
| **Integrations** | URL, mock API keys in `empresa_integraciones` | Does not trigger EDI ingest or create `shipments` |
| **LogiPulse AI** | Context text in `empresas.contexto_ia` | Does not insert logistics table rows |
| **Admin** | Companies and users | Does not manage carriers/shipments |

In production, an **EDI/TMS worker** (out of Capstone scope) would write to `edi_ingest_logs` and `shipments`. Data Pipeline **displays** ingest run history.

---

## Roles and visibility

| Role | Sees operations | Sees Admin |
|------|-----------------|------------|
| **superadmin** | No (redirects to `/admin`) | Yes — all companies |
| **usuario / analyst** | Yes — only their `empresa_id` | No |

To view dashboards with demo data:

1. NorthLine or Redwood tenant must exist (seed or sync)
2. Analyst user assigned to that tenant with modules FIN, LGL, DPM, ia, integraciones
3. Login as analyst (not superadmin)

---

## Row Level Security (RLS)

Typical policy on logistics tables:

```sql
empresa_id = current_user_empresa_id() OR is_superadmin()
```

- **Analyst**: only rows for their tenant
- **Superadmin**: full access via admin Edge Functions (`admin-empresas`, `admin-usuarios`) with service role

Schema: `supabase/migrations/20260608000000_logistics_modules.sql`

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Empty module tables | Seed not applied or user without `empresa_id` | `db:push` + login as tenant analyst |
| Admin has no companies | Edge Functions not deployed | `npm run functions:deploy` |
| AI no response | Missing `GEMINI_API_KEY` in Supabase Secrets | [Google AI Studio](https://aistudio.google.com) → Get API key |
| LogiPulse AI missing from menu | Modules `ia`/`integraciones` not assigned | Migration `20260609000000_*` or reassign in Admin |
| Redwood data missing | Snowflake sync not run | `snowflake:etl` + `snowflake:sync` — see SNOWFLAKE_PIPELINE.md |
