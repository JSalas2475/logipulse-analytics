-- Bootstrap superadmin para LogiPulse Analytics (nuevo proyecto Capstone).
-- Ejecutar después de crear el usuario en Supabase Auth.
-- Reemplazar el email con el superadmin real antes de aplicar.

INSERT INTO public.usuarios (id, email, nombre, rol, empresa_id, modulos_asignados, activo)
SELECT
  u.id,
  u.email,
  'Administrador',
  'superadmin',
  NULL,
  ARRAY['FIN', 'LGL']::text[],
  true
FROM auth.users u
WHERE u.email = 'admin@logipulse-demo.com'
ON CONFLICT (id) DO UPDATE SET
  rol = 'superadmin',
  modulos_asignados = ARRAY['FIN', 'LGL']::text[],
  activo = true;
