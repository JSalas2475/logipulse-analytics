-- ─────────────────────────────────────────────────────────────────
-- Habilitar Supabase Realtime en la tabla `pendientes`.
--
-- Sin esta migración, las suscripciones `postgres_changes` en el cliente
-- nunca reciben eventos → el Kanban requiere refresh para ver cambios.
--
-- REPLICA IDENTITY FULL hace que los UPDATE incluyan la fila entera
-- (antes y después), necesario para que `*` events traigan toda la
-- data en el payload.
-- ─────────────────────────────────────────────────────────────────

BEGIN;

-- Asegurar que la publicación supabase_realtime existe (default en Supabase)
-- Si la publicación no existe (proyecto custom), créala vacía primero:
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

-- Agregar `pendientes` a la publicación (idempotente con DO block)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'pendientes'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.pendientes;
  END IF;
END $$;

-- REPLICA IDENTITY FULL para que UPDATEs incluyan la fila completa
ALTER TABLE public.pendientes REPLICA IDENTITY FULL;

COMMIT;
