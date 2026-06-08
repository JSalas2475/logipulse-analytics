# Capstone Setup — LogiPulse Analytics

Guía rápida de configuración para el proyecto MSSE Capstone (Quantic).

## 1. Requisitos

- Node.js 22+
- Git
- Cuenta Supabase (proyecto nuevo, independiente)
- Cuenta GitHub — **repo nuevo tuyo** (el código llegó por ZIP; `git init` ya dio historial limpio)

## 2. Setup local

Si clonas **tu** repo del Capstone (después de crearlo en GitHub):

```powershell
git clone https://github.com/TU_USUARIO/logipulse-analytics.git
cd logipulse-analytics
npm.cmd install
copy .env.example .env.local
# Credenciales de TU proyecto Supabase nuevo (ver ONBOARDING.md)
npm.cmd run dev
```

Si trabajas desde la carpeta del ZIP (sin clonar aún):

```powershell
cd C:\Users\jorge\Downloads\Capstone
npm.cmd install
copy .env.example .env.local
npm.cmd run dev
```

## 3. Supabase (proyecto nuevo — no reutilizar credenciales ajenas)

1. Crear en https://supabase.com/dashboard/new/new-project
2. Copiar URL + anon key a `.env.local`
3. Vincular y desplegar:

```powershell
supabase link --project-ref TU_PROJECT_REF
supabase db push
supabase functions deploy admin-empresas
supabase functions deploy admin-usuarios
supabase functions deploy ai-gemini
supabase functions deploy search-cse
```

Crear superadmin en Auth, luego aplicar `supabase/migrations/20260607000000_bootstrap_logipulse_admin.sql` con tu email.

## 4. Entregables Quantic

| Item | Acción |
|------|--------|
| Repo | Push a GitHub; invitar `quantic-grader` |
| Deploy | Render/Railway — link en README (Fase 2) |
| Task board | Trello — ver `docs/TRELLO.md` |
| Design doc | `docs/DESIGN_AND_TESTING.md` |
| Demo | Grabación 15–20 min (Fase 3) |

## 5. Verificación Fase 1

```powershell
npm run lint
npm run build
```

Escaneo de branding (sin matches P0 en código activo):

```powershell
rg -i "flow by|liquidflow|ezorr|shoplytixs" --glob '!node_modules' --glob '!legacy' --glob '!src/pages/marketing'
```

## 6. Convenciones

- Origen: ZIP → rebrand LogiPulse → `git init` (historial nuevo, no fork)
- Push solo a **tu** remote; el repo original de la consultora no existe en tu `git remote`
- Branches: `feature/*`, `fix/*`
- No commitear `.env.local`
- Migrations solo en `supabase/migrations/`
