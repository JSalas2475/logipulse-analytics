-- ════════════════════════════════════════════════════════════════
-- Bootstrap del superadmin — SOLO se corre UNA VEZ al iniciar el proyecto.
-- Si ya tienes un superadmin (admin@liquidflow.com), no es necesario ejecutar.
-- ════════════════════════════════════════════════════════════════
-- USO:
--   1. Ir a Supabase Dashboard → Authentication → Users → "Add user"
--      Crear: email=admin@tu-dominio.com, password=<elegir>
--   2. Ir a Supabase Dashboard → SQL Editor
--   3. Pegar este SQL, REEMPLAZAR el email con el que usaste arriba, ejecutar
-- ════════════════════════════════════════════════════════════════

INSERT INTO public.usuarios (
  id,
  nombre,
  rol,
  empresa_id,
  empresa_nombre,
  modulos_asignados,
  activo,
  theme
)
SELECT
  u.id,
  'Administrador',
  'superadmin',
  NULL,
  'Flow',
  ARRAY['FIN', 'MKT', 'DO', 'LGL'],
  true,
  'dark'
FROM auth.users u
WHERE u.email = 'admin@liquidflow.com'   -- ⚠️ Cambiar al email real del superadmin
  AND NOT EXISTS (
    SELECT 1 FROM public.usuarios WHERE id = u.id
  );
