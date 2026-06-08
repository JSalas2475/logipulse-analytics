-- Habilitar LogiPulse AI e Integraciones en NorthLine y usuarios tenant existentes

UPDATE public.empresas
SET modulos_habilitados = (
  SELECT ARRAY(
    SELECT DISTINCT unnest(
      COALESCE(modulos_habilitados, ARRAY[]::text[]) || ARRAY['ia', 'integraciones']::text[]
    )
  )
)
WHERE nombre = 'NorthLine Logistics';

UPDATE public.usuarios u
SET modulos_asignados = (
  SELECT ARRAY(
    SELECT DISTINCT unnest(
      COALESCE(u.modulos_asignados, ARRAY[]::text[]) || ARRAY['ia', 'integraciones']::text[]
    )
  )
)
FROM public.empresas e
WHERE u.empresa_id = e.id
  AND e.nombre = 'NorthLine Logistics';
