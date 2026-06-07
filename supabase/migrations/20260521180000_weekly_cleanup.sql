-- ─────────────────────────────────────────────────────────────────
-- Limpieza semanal automática de pendientes completados.
--
-- Cada domingo a las 23:59 (hora MX), un pg_cron job elimina TODAS las
-- filas de `pendientes` cuyo `estado = 'completado'`.
--
-- Lógica del horario:
--   Postgres pg_cron corre en UTC. Domingo 23:59 MX (UTC-6) = Lunes 05:59 UTC.
--   Usamos `59 5 * * 1` (Lunes 05:59 UTC) = Domingo 23:59 MX.
-- ─────────────────────────────────────────────────────────────────

BEGIN;

-- 1. Habilitar pg_cron (Supabase lo tiene disponible — schema 'extensions')
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;

-- 2. Función que hace el cleanup
--    SECURITY DEFINER → corre como el dueño (postgres) → bypassea RLS
CREATE OR REPLACE FUNCTION public.cleanup_completed_pendientes()
RETURNS TABLE (deleted_count BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count BIGINT;
BEGIN
  WITH removed AS (
    DELETE FROM public.pendientes
    WHERE estado = 'completado'
    RETURNING id
  )
  SELECT COUNT(*) INTO v_count FROM removed;

  -- Audit trail mínimo
  RAISE NOTICE 'cleanup_completed_pendientes: % filas eliminadas', v_count;

  RETURN QUERY SELECT v_count;
END;
$$;

-- Permite que solo el postgres role pueda ejecutarla (pg_cron lo hará)
REVOKE ALL ON FUNCTION public.cleanup_completed_pendientes() FROM PUBLIC;

-- 3. Schedule del cron: Domingo 23:59 MX = Lunes 05:59 UTC
--    Cron syntax: minute hour day month day_of_week
--                 59     5    *   *     1            → Lunes 05:59 UTC
DO $$
BEGIN
  -- Borrar job previo si existía (idempotente)
  PERFORM cron.unschedule('weekly-cleanup-completed-pendientes')
  WHERE EXISTS (
    SELECT 1 FROM cron.job WHERE jobname = 'weekly-cleanup-completed-pendientes'
  );

  -- Crear el job
  PERFORM cron.schedule(
    'weekly-cleanup-completed-pendientes',
    '59 5 * * 1',
    $cron$SELECT public.cleanup_completed_pendientes()$cron$
  );
END $$;

COMMIT;
