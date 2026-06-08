# GitHub Actions Secrets — CI E2E

Add these in **GitHub → logipulse-analytics → Settings → Secrets and variables → Actions**.

| Secret | Value source | Enables |
|--------|--------------|---------|
| `VITE_SUPABASE_URL` | Supabase → Project Settings → API | E2E auth + module tests against real backend |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon key | Same |
| `VITE_SUPERADMIN_EMAIL` | Your superadmin email | Build env parity |
| `E2E_DEMO_EMAIL` | NorthLine or Redwood analyst email | `e2e/modules.spec.js` sidebar smoke |
| `E2E_DEMO_PASSWORD` | Analyst password | Same |

Without `E2E_DEMO_*`, module E2E tests skip gracefully; CI still passes with bootstrap smoke only.

After adding secrets, re-run the **e2e** workflow on `main` to verify 5+ tests pass.

## CI workflow reference

Secrets are consumed by [.github/workflows/ci.yml](../.github/workflows/ci.yml):

- **build** job: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPERADMIN_EMAIL`
- **e2e** job: same + `E2E_DEMO_EMAIL`, `E2E_DEMO_PASSWORD`

Snowflake credentials (`SNOWFLAKE_*`, `SUPABASE_SERVICE_ROLE_KEY`) are **local/script only** — never add to GitHub Actions unless you automate scheduled sync.
