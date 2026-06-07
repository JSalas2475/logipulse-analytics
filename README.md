# LogiPulse Analytics

Supply Chain BI & Operations Hub — plataforma modular de inteligencia operativa y optimización de cadena de suministro.

**MSSE Capstone Project** — Quantic School of Business and Technology

## Stack

- **Frontend**: React 19 + Vite 8 + Tailwind 3 + framer-motion + recharts
- **Backend**: Supabase (Postgres + Auth + Storage + Edge Functions)
- **AI**: Claude via Edge Function `ai-claude`
- **Deploy target**: Render / Railway (static SPA + Supabase BaaS)

## Módulos

| Módulo | Ruta | Descripción |
|--------|------|-------------|
| Control Tower | `/dashboard` | KPIs de transporte en tiempo real |
| Freight Audit | `/fin` | Carriers, costos y auditoría de fletes |
| Risk & Compliance | `/lgl` | Disrupciones, aduanas y cumplimiento |
| Data Pipeline | `/pipeline` | Ingesta EDI y salud de datos (Fase 2) |
| LogiPulse AI | `/ia` | Contexto de IA para análisis logístico |

## Inicio rápido

```bash
npm install
cp .env.example .env.local   # configurar Supabase
npm run dev                  # http://localhost:5173
```

Ver **[ONBOARDING.md](./ONBOARDING.md)** para setup completo.

## Estructura

```
logipulse-analytics/
├── src/
│   ├── pages/         # tower/, freight/, compliance/, pipeline/ (Fase 2)
│   ├── components/    # UI compartido y widgets por módulo
│   ├── lib/           # Storage layers (Supabase PostgREST)
│   ├── context/       # AuthContext, ThemeContext
│   └── router/        # React Router + guards
├── supabase/
│   ├── functions/     # admin-*, ai-claude, search-cse
│   └── migrations/    # Schema + RLS multi-tenant
├── docs/              # Design & testing document
└── legacy/            # Integraciones heredadas (excluidas del producto)
```

## Entregables Capstone

| Entregable | Ubicación |
|------------|-----------|
| Repositorio | Este repo — compartir con `quantic-grader` |
| Deploy | URL en README tras Fase 2 |
| Task board | [Trello Board](https://trello.com) — ver `docs/TRELLO.md` |
| Design & Testing | [docs/DESIGN_AND_TESTING.md](./docs/DESIGN_AND_TESTING.md) |
| Demo | Grabación 15–20 min (Fase 3) |

## Comandos

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Dev server |
| `npm run build` | Build producción |
| `npm run lint` | ESLint |
| `supabase db push --linked` | Aplicar migrations |
| `supabase functions deploy <name>` | Deploy Edge Function |

## Seguridad

- RLS multi-tenant por `empresa_id`
- Service role solo en Edge Functions
- API keys de IA nunca en el bundle cliente
- Escaneo de secretos con gitleaks antes de push

## Licencia

Proyecto académico — MSSE Capstone. Código desarrollado como refactor independiente para fines educativos.
