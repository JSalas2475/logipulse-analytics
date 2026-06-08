# Deploy — LogiPulse Analytics

Checklist para entrega Capstone (Render + Supabase).

## 1. GitHub

```powershell
git init   # si aún no existe
git add .
git commit -m "Fase 3: entrega Capstone LogiPulse Analytics"
git remote add origin https://github.com/TU_USUARIO/logipulse-analytics.git
git push -u origin main
```

- No commitear `.env.local`
- Invitar `quantic-grader` como colaborador si lo requiere el curso

## 2. Supabase (remoto)

```powershell
npm run db:push
npm run functions:deploy
```

**Edge Function Secrets** (Dashboard → Project → Edge Functions → Secrets):

| Secret | Uso |
|--------|-----|
| `SUPABASE_SERVICE_ROLE_KEY` | Admin Edge Functions |
| `GEMINI_API_KEY` | LogiPulse AI chat (Google AI Studio) |

## 3. Render Static Site

1. [render.com](https://render.com) → New → **Static Site**
2. Conectar repo GitHub
3. Build: `npm install && npm run build`
4. Publish directory: `dist`
5. Environment variables:

```
VITE_SUPABASE_URL=https://TU_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_SUPERADMIN_EMAIL=tu-email@dominio.com
VITE_API_URL=https://TU_PROJECT.supabase.co/functions/v1
VITE_APP_VERSION=1.0.0-capstone
```

6. Deploy → copiar URL pública al README

Alternativa: usar `render.yaml` en la raíz del repo (Blueprint).

## 4. Post-deploy verification

- [ ] Login superadmin → Admin → Companies
- [ ] Login NorthLine analyst → Control Tower with data
- [ ] LogiPulse AI in sidebar + chat returns full responses (not truncated)
- [ ] Run `npm run db:push` if migration `20260610000000_northline_contexto_ia_seed.sql` not yet applied
- [ ] `npm test` and `npm run build` pass in CI
- [ ] Optional: set `E2E_DEMO_EMAIL` / `E2E_DEMO_PASSWORD` and run `npm run test:e2e` for module smoke

**Sprint 4 verified locally:** unit tests (15), E2E auth (2), build OK, `ai-gemini` redeployed with `thinkingBudget: 0` and `maxOutputTokens: 2048`.

## 5. Entregables Quantic

| Item | Ubicación |
|------|-----------|
| Repo | GitHub |
| Deploy URL | README.md |
| Design & Testing | docs/DESIGN_AND_TESTING.md |
| Data guide | docs/DATA.md |
| Demo script | docs/DEMO_SCRIPT.md |
| Task board | docs/TRELLO.md |
