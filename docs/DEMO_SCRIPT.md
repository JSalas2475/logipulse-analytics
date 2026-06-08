# Demo Script — LogiPulse Analytics (15–20 min)

MSSE Capstone — Quantic School of Business and Technology

## Pre-requisitos

- App en [https://logipulse-analytics.onrender.com](https://logipulse-analytics.onrender.com) o localhost
- Superadmin: `VITE_SUPERADMIN_EMAIL`
- Usuario analyst asignado a **NorthLine Logistics**
- `npm run db:push` aplicado (seed demo)
- `GEMINI_API_KEY` en Supabase (Google AI Studio, free tier)

---

## Guion

### 0:00 – 2:00 — Admin y multi-tenancy

1. Login **superadmin**
2. **Administración → Empresas** — mostrar NorthLine Logistics, módulos habilitados
3. **Administración → Usuarios** — mostrar analyst demo
4. Mencionar: Edge Functions + RLS, credenciales nunca en el cliente

### 2:00 – 5:00 — Control Tower

1. Logout → login **analyst NorthLine**
2. Sidebar: 6 módulos (Control Tower, Freight, Risk, Pipeline, IA, Integraciones)
3. **Control Tower** — KPIs OTD, cost/mile, envíos en riesgo, gráfico tendencia
4. Tabla de envíos at_risk / delayed

### 5:00 – 8:00 — Freight + Risk

1. **Freight Audit** — scorecard carriers, facturas con discrepancias
2. **Risk & Compliance** — alertas clima/aduanas/puerto, filtros por tipo
3. Conectar con operaciones reales: visibility + audit + risk

### 8:00 – 10:00 — Data Pipeline + origen de datos

1. **Data Pipeline** — health metrics, logs EDI/TMS
2. Explicar: data viene de **seed SQL** / migraciones ([DATA.md](./DATA.md))
3. Integraciones guarda credenciales; ingesta real sería un worker externo

### 10:00 – 13:00 — LogiPulse AI

1. **LogiPulse AI** — panel contexto (flota, lanes, carriers)
2. Guardar contexto
3. **Asistente** — prompt sugerido: *"Resume envíos en riesgo"*
4. Mencionar: Gemini vía Edge Function `ai-gemini`, contexto inyectado

### 13:00 – 15:00 — Integraciones + arquitectura

1. **Integraciones** — TMS, WMS, EDI mock
2. Stack: React 19, Vite, Tailwind, Supabase, recharts
3. Tests: Vitest + Playwright, CI GitHub Actions
4. Deploy URL: https://logipulse-analytics.onrender.com + repo GitHub

### 15:00 – 20:00 — Q&A / cierre

- Design doc: `docs/DESIGN_AND_TESTING.md`
- Task board: `docs/TRELLO.md`
- Cómo agregar data: `docs/DATA.md`

---

## Checklist pre-grabación

- [ ] NorthLine visible en Admin
- [ ] Analyst ve datos en todos los módulos
- [ ] Chat IA responde (API key configurada)
- [ ] Build producción OK (`npm run build`)
- [ ] URL Render en README (si aplica)
