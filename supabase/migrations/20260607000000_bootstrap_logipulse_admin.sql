-- Bootstrap superadmin para LogiPulse Analytics (Capstone).
-- Crear primero el usuario en Supabase Auth con el mismo email.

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
WHERE u.email = 'jorge.a.salas.chavez@gmail.com'
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  rol = 'superadmin',
  modulos_asignados = ARRAY['FIN', 'LGL']::text[],
  activo = true;
