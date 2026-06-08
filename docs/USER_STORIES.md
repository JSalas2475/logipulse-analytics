# User Stories — LogiPulse Analytics

MSSE Capstone — acceptance criteria in Given/When/Then format.

## Sprint 2 — Logistics modules

### US-10 Control Tower KPIs

**As** a logistics analyst  
**I want** to see OTD, cost/mile, dwell, and at-risk shipments  
**So that** I can monitor transport performance in real time.

- **Given** I am logged in as an analyst assigned to a tenant with shipment data  
- **When** I open Control Tower (`/dashboard`)  
- **Then** I see KPI tiles and an at-risk shipments table  
- **Test:** `towerStorage.test.js`, `e2e/modules.spec.js`

### US-11 Freight Audit

**As** a freight analyst  
**I want** carrier scorecards and invoice discrepancies  
**So that** I can audit freight spend.

- **Given** carriers and invoices exist for my tenant  
- **When** I open Freight Audit (`/fin`)  
- **Then** I see carrier metrics and invoice audit summary  

### US-12 Risk & Compliance

**As** an operations manager  
**I want** route alerts by type and severity  
**So that** I can respond to disruptions and customs delays.

- **Given** active route alerts for my tenant  
- **When** I filter alerts on Risk & Compliance (`/lgl`)  
- **Then** the list updates by alert type  

### US-13 Data Pipeline

**As** a data engineer  
**I want** EDI ingest health metrics  
**So that** I can monitor integration reliability.

- **Given** EDI ingest logs exist  
- **When** I open Data Pipeline (`/pipeline`)  
- **Then** I see success rate and recent run status  

### US-14 Demo seed data

**As** a developer  
**I want** idempotent SQL seed for NorthLine Logistics  
**So that** demos work without manual data entry.

- **Given** migrations applied  
- **When** I run `npm run db:push`  
- **Then** NorthLine has carriers, shipments, alerts, and EDI logs  

### US-15 Automated testing + CI

**As** a team  
**I want** Vitest, Playwright, and GitHub Actions  
**So that** regressions are caught before deploy.

- **Given** the repo on `main`  
- **When** CI runs  
- **Then** lint, unit tests, build, and E2E execute  

## Sprint 3 — AI + delivery

### US-20 / US-21 LogiPulse AI

**As** a logistics analyst  
**I want** a Gemini assistant with tenant context and live KPIs  
**So that** I get actionable supply-chain answers.

- **Given** `contexto_ia` and operational data for my tenant  
- **When** I send a message on `/ia`  
- **Then** the assistant responds in English using company context and live snapshot  
- **Test:** `aiContextBuilder.test.js`, `claude.test.js`

### US-18 Integraciones

**As** an admin  
**I want** to store TMS/WMS/EDI connection metadata  
**So that** integration endpoints are documented per tenant.

### US-24 Production deploy

**As** a grader  
**I want** a public deploy URL  
**So that** I can use the app without local setup.

- **URL:** https://logipulse-analytics.onrender.com

## Sprint 4 — Enterprise data + rubric 5/5

### US-26 Snowflake data pipeline

**As** a product owner  
**I want** Redwood analytics data in my personal Snowflake and synced to Supabase  
**So that** the demo uses real enterprise logistics metrics.

- **Given** read access to Snowflake Redwood and a personal Snowflake account  
- **When** I run `npm run snowflake:etl` then `npm run snowflake:sync`  
- **Then** personal Snowflake schema `LOGIPULSE_CAPSTONE` is populated and Supabase ops tables reflect Redwood data for tenant **Redwood Logistics**  

### US-25 Capstone recording

**As** a student  
**I want** a 15–20 min recording of the deployed system  
**So that** I meet the Presentation Rubric.

- See [RECORDING.md](./RECORDING.md)

## Admin

### US-Admin Multi-tenant

**As** a superadmin  
**I want** to manage companies and users with module assignments  
**So that** tenants are isolated via RLS.

- **Given** superadmin role  
- **When** I open Admin → Companies / Users  
- **Then** I can create tenants and assign modules FIN, LGL, DPM, ia, integraciones  
