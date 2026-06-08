# Onboarding — LogiPulse Analytics (Capstone)

Proyecto **100% independiente**. Backend, repo, deploy y credenciales son tuyos — nada del codebase anterior.

> **Tiempo estimado**: 30–45 min (primera vez con Supabase)

## 1. Cuentas (gratis)

| Servicio | Para qué |
|----------|----------|
| [GitHub](https://github.com) | Repo del Capstone + CI |
| [Supabase](https://supabase.com/dashboard) | Postgres, Auth, Edge Functions |
| Render o Railway (Fase 2) | Hosting del frontend |

## 2. Software local

```powershell
node --version   # v22+
npm.cmd --version
git --version
```

Si PowerShell bloquea `npm`, usa `npm.cmd` en su lugar.

## 3. Supabase — proyecto NUEVO (obligatorio)

1. Ve a [supabase.com/dashboard/new/new-project](https://supabase.com/dashboard/new/new-project)
2. Nombre sugerido: **logipulse-capstone**
3. Guarda la contraseña de la base de datos
4. Cuando esté listo: **Project Settings → API**
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** → `VITE_SUPABASE_ANON_KEY`

## 4. Variables de entorno

En la raíz del repo:

```powershell
copy .env.example .env.local
```

Edita `.env.local` con **solo** las credenciales de tu proyecto nuevo:

```env
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_SUPERADMIN_EMAIL=tu-email@dominio.com
VITE_API_URL=https://xxxxxxxx.supabase.co/functions/v1
```

## 5. Schema y Edge Functions

Instala [Supabase CLI](https://supabase.com/docs/guides/cli) si no la tienes.

```powershell
cd C:\Users\jorge\Downloads\Capstone
supabase login
supabase link --project-ref TU_PROJECT_REF
supabase db push
supabase functions deploy admin-empresas
supabase functions deploy admin-usuarios
supabase functions deploy ai-gemini
supabase functions deploy search-cse
```

En Supabase Dashboard → **Edge Functions → Secrets**, configura al menos:
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY` (Google AI Studio → [aistudio.google.com](https://aistudio.google.com) → Get API key)

## 6. Primer usuario (superadmin)

1. **Authentication → Users → Add user** — crea tu email + contraseña
2. En **SQL Editor**, ejecuta (cambia el email):

```sql
INSERT INTO public.usuarios (id, email, nombre, rol, empresa_id, modulos_asignados, activo)
SELECT u.id, u.email, 'Administrador', 'superadmin', NULL, ARRAY['FIN','LGL']::text[], true
FROM auth.users u
WHERE u.email = 'tu-email@dominio.com'
ON CONFLICT (id) DO UPDATE SET rol = 'superadmin', activo = true;
```

> Si `usuarios` aún no existe, corre `supabase db push` primero.

## 7. Arrancar la app

```powershell
npm.cmd install
npm.cmd run dev
```

Abre http://localhost:5173 e inicia sesión con el usuario que creaste.

## 8. Datos operativos

Los envíos, carriers, alertas y logs EDI se cargan vía **migrations/seed**, no desde formularios en la app.

Ver **[docs/DATA.md](./docs/DATA.md)** — mapa tablas, cómo agregar registros con SQL, roles y troubleshooting.

## Convenciones

- **Origen del código:** descarga ZIP (no fork de GitHub). `git init` crea historial nuevo — sin vínculo al repo original.
- **Remote:** solo tu repo GitHub del Capstone. No hay push posible ni deseado al proyecto de la consultora.
- Compartir con `quantic-grader` cuando esté listo
- Nunca commitear `.env.local`
