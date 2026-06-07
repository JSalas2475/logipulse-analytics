# Onboarding — LogiPulse Analytics

Guía de setup local para el proyecto Capstone MSSE.

> **Tiempo estimado**: 20–30 minutos

## Pre-requisitos

| Herramienta | Verificar | Instalar |
|-------------|-----------|----------|
| **Node.js 22+** | `node --version` | https://nodejs.org/ |
| **Git** | `git --version` | https://git-scm.com/ |
| **Supabase CLI** | `supabase --version` | https://supabase.com/docs/guides/cli |

Cuentas gratuitas necesarias:

- **GitHub** — hosting del repositorio
- **Supabase** — backend (DB, Auth, Edge Functions)
- **Render o Railway** — deploy del frontend (Fase 2)

## Setup local

### 1. Clonar e instalar

```powershell
git clone <tu-repo-logipulse>
cd logipulse-analytics
npm install
```

### 2. Configurar Supabase

1. Crear un **nuevo proyecto** en [Supabase Dashboard](https://supabase.com/dashboard)
2. Copiar URL y anon key
3. Crear `.env.local` desde la plantilla:

```powershell
cp .env.example .env.local
```

4. Editar `.env.local` con tus credenciales

### 3. Aplicar migrations

```powershell
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase functions deploy admin-empresas
supabase functions deploy admin-usuarios
supabase functions deploy ai-claude
supabase functions deploy search-cse
```

### 4. Crear superadmin

Ejecutar en SQL Editor de Supabase o via migration `20260607000000_bootstrap_logipulse_admin.sql` con tu email.

### 5. Arrancar

```powershell
npm run dev
```

Abrir http://localhost:5173

## Convenciones

- **Branches**: `feature/<nombre>`, `fix/<nombre>` — nunca push directo a `main`
- **Migrations**: solo por archivos en `supabase/migrations/`
- **Secrets**: nunca en `.env.local` commiteado; usar Supabase secrets para Edge Functions

## Soporte

- Logs Supabase: Dashboard → Logs
- Issues: GitHub Issues del repositorio
