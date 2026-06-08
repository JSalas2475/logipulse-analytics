# Snowflake Data Pipeline — Redwood → Personal → Supabase

Enterprise data initiative for LogiPulse Analytics Capstone. The **Render deploy and Supabase project stay unchanged**; only operational tables are refreshed after sync.

## Architecture

```mermaid
flowchart LR
  SFcorp[(Snowflake Redwood read-only)]
  SFpersonal[(Personal Snowflake LOGIPULSE_CAPSTONE)]
  ETL[npm run snowflake:etl]
  Sync[npm run snowflake:sync]
  SB[(Supabase Postgres)]
  Render[Render SPA]
  SFcorp --> ETL --> SFpersonal
  SFpersonal --> Sync --> SB
  Render -->|VITE_SUPABASE_* unchanged| SB
```

**Not used in demo:** live Snowflake queries from Edge Functions (documented as roadmap — higher timeout/credential risk during recording).

---

## Prerequisites

1. Read-only access to **Snowflake Redwood** (corporate)
2. **Personal Snowflake** account with a database/schema you control
3. **Supabase service role key** (for sync upserts — never `VITE_*`)
4. Node.js 22+ and `npm install` in this repo

---

## Environment variables (`.env.local` only)

Add to `.env.local` (never commit):

```env
# Corporate Redwood (source, read-only)
SNOWFLAKE_REDWOOD_ACCOUNT=your_account
SNOWFLAKE_REDWOOD_USER=your_user
SNOWFLAKE_REDWOOD_PASSWORD=your_password
SNOWFLAKE_REDWOOD_WAREHOUSE=COMPUTE_WH
SNOWFLAKE_REDWOOD_DATABASE=REDWOOD_DB
SNOWFLAKE_REDWOOD_SCHEMA=ANALYTICS

# Personal Snowflake (target warehouse)
SNOWFLAKE_PERSONAL_ACCOUNT=your_personal_account
SNOWFLAKE_PERSONAL_USER=your_personal_user
SNOWFLAKE_PERSONAL_PASSWORD=your_personal_password
SNOWFLAKE_PERSONAL_WAREHOUSE=COMPUTE_WH
SNOWFLAKE_PERSONAL_DATABASE=LOGIPULSE
SNOWFLAKE_PERSONAL_SCHEMA=LOGIPULSE_CAPSTONE

# Supabase sync (service role — server/script only)
SUPABASE_URL=https://irsjhsociymfuifwsdah.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Tenant name for upserts (default: Redwood Logistics)
SNOWFLAKE_SYNC_TENANT=Redwood Logistics
```

Adjust `SNOWFLAKE_REDWOOD_*` database/schema/table names to match your corporate views. Edit `scripts/snowflake/mapping.json` if column names differ.

---

## Step 1 — ETL to personal Snowflake

```powershell
npm run snowflake:etl
```

- Connects to Redwood (read-only SELECT)
- Creates schema `LOGIPULSE_CAPSTONE` if missing
- Creates mirror tables: `CARRIERS`, `SHIPMENTS`, `FREIGHT_INVOICES`, `ROUTE_ALERTS`, `EDI_INGEST_LOGS`
- Truncates + reloads from corporate source views/tables defined in `mapping.json`

Verify in **Snowsight** before sync.

---

## Step 2 — Sync to Supabase

```powershell
npm run snowflake:sync
```

- Reads from personal Snowflake
- Ensures tenant **Redwood Logistics** exists (`20260611000000_redwood_logistics_tenant.sql`)
- Upserts into `carriers`, `shipments`, `freight_invoices`, `route_alerts`, `edi_ingest_logs`
- Appends `edi_ingest_logs` row: `source: snowflake-personal`, `status: success`

Create an analyst user in Admin assigned to Redwood Logistics before demo.

---

## Column mapping

See `scripts/snowflake/mapping.json` for source → target field maps per entity. Scripts normalize:

- Shipment `status` → `in_transit` | `delivered` | `delayed` | `at_risk`
- Alert `alert_type` → `weather` | `customs` | `port` | `strike` | `other`
- Numeric fields coerced for Postgres `NUMERIC` columns

---

## Demo flow

1. Run ETL + sync **before** recording (not live during demo)
2. Recording: ~2 min Snowsight + ~13 min LogiPulse on Render with synced data
3. `aiContextBuilder` automatically reflects live KPIs post-sync

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `snowflake-sdk` not found | `npm install` (included in devDependencies) |
| Redwood connection denied | Verify VPN / IP allowlist / read-only role |
| Empty sync | Check personal SF has rows after `snowflake:etl` |
| RLS hides data | Login as analyst assigned to Redwood Logistics |
| Duplicate carriers | Sync deletes tenant ops rows before reload (see script) |

---

## Roadmap (not implemented)

- Edge Function live Snowflake ingest for on-demand queries
- Scheduled cron sync (GitHub Actions + secrets)
- Second tenant contrast: NorthLine synthetic vs Redwood real
