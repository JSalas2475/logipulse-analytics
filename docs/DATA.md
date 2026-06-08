# LogiPulse Analytics — Data Guide

Referencia de **de dónde sale la data** en la app y **cómo agregar más registros**.

## Mapa módulo → tabla

| Módulo (ruta) | Storage | Tablas Postgres |
|---------------|---------|-----------------|
| Control Tower (`/dashboard`) | `src/lib/towerStorage.js` | `shipments` (+ join `carriers`) |
| Freight Audit (`/fin`) | `src/lib/freightStorage.js` | `carriers`, `freight_invoices` |
| Risk & Compliance (`/lgl`) | `src/lib/complianceStorage.js` | `route_alerts` |
| Data Pipeline (`/pipeline`) | `src/lib/pipelineStorage.js` | `edi_ingest_logs` |
| LogiPulse AI (`/ia`) | directo Supabase | `empresas.contexto_ia` (JSON, no operacional) |
| Integraciones (`/integraciones`) | `src/lib/integrationsStorage.js` | `empresa_integraciones` (credenciales, no envíos) |

**Admin** (`/admin/*`) gestiona `empresas` y `usuarios` vía Edge Functions — no crea envíos ni alertas.

---

## Flujo de datos

```
Migration seed / SQL manual  →  Postgres (RLS por empresa_id)  →  *Storage.js  →  React pages (solo lectura)
```

Los módulos operativos **no tienen formularios CRUD** en Fase 3. La app **lee** y visualiza; la carga es por **seed** o **SQL**.

---

## Demo seed (NorthLine Logistics)

Archivo: `supabase/migrations/20260608010000_logistics_demo_seed.sql`

Al ejecutar `npm run db:push`:

1. Crea la empresa **NorthLine Logistics** (Dallas, TX) si no existe
2. Módulos: FIN, LGL, DPM, ia, integraciones
3. Inserta (si no hay filas previas):
   - 3 **carriers** (SwiftLine, Gulf Haul, Midwest Express)
   - 7 **shipments** (in_transit, at_risk, delayed, delivered)
   - **freight_invoices** por carrier
   - 4 **route_alerts** (weather, customs, port, strike)
   - 4 **edi_ingest_logs** (EDI-214, EDI-210, TMS-API, WMS-Feed)

El seed es **idempotente**: no duplica si ya hay datos para esa empresa.

---

## Cómo cargar más data

### 1. Re-aplicar migrations (recomendado en greenfield)

```powershell
npm run db:push
```

### 2. Supabase SQL Editor

Con sesión de superadmin o usuario con `empresa_id`, puedes INSERT directo. Ejemplo — nuevo envío:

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

Ejemplo — alerta de riesgo:

```sql
INSERT INTO public.route_alerts (empresa_id, alert_type, severity, region, title, message)
SELECT e.id, 'weather', 'medium', 'Midwest', 'Nieve en I-80', 'Retrasos 6–12h en corredor.'
FROM public.empresas e WHERE e.nombre = 'NorthLine Logistics';
```

### 3. Nueva migration SQL

Para datos versionados en el repo, añade un archivo en `supabase/migrations/` y ejecuta `npm run db:push`.

---

## Qué NO alimenta tablas operativas

| Pantalla | Qué guarda | Qué NO hace |
|----------|------------|-------------|
| **Integraciones** | URL, API keys mock en `empresa_integraciones` | No dispara ingesta EDI ni crea `shipments` |
| **LogiPulse AI** | Texto de contexto en `empresas.contexto_ia` | No inserta filas en tablas logísticas |
| **Admin** | Empresas y usuarios | No gestiona carriers/envíos |

En producción real, un **worker EDI/TMS** (fuera del scope Capstone) escribiría en `edi_ingest_logs` y `shipments`. Data Pipeline **muestra** el historial de esas corridas.

---

## Roles y visibilidad

| Rol | Ve operaciones | Ve Admin |
|-----|----------------|----------|
| **superadmin** | No (redirige a `/admin`) | Sí — todas las empresas |
| **usuario / analyst** | Sí — solo su `empresa_id` | No |

Para ver dashboards con datos demo:

1. Empresa NorthLine debe existir (seed)
2. Usuario analyst asignado a NorthLine con módulos FIN, LGL, DPM, ia, integraciones
3. Login con ese usuario (no superadmin)

---

## Row Level Security (RLS)

Política típica en tablas logísticas:

```sql
empresa_id = current_user_empresa_id() OR is_superadmin()
```

- **Analyst**: solo filas de su tenant
- **Superadmin**: acceso total vía Edge Functions admin (`admin-empresas`, `admin-usuarios`) con service role

Schema: `supabase/migrations/20260608000000_logistics_modules.sql`

---

## Troubleshooting

| Síntoma | Causa probable | Solución |
|---------|----------------|----------|
| Tablas vacías en módulos | Seed no aplicado o usuario sin `empresa_id` | `db:push` + login analyst NorthLine |
| Admin sin empresas | Edge Functions no desplegadas | `npm run functions:deploy` |
| IA sin respuesta | Falta `GEMINI_API_KEY` en Supabase Secrets | [Google AI Studio](https://aistudio.google.com) → Get API key |
| LogiPulse AI no en menú | Módulos `ia`/`integraciones` no asignados | Migration `20260609000000_*` o reasignar en Admin |
