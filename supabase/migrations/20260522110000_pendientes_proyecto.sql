-- Añade columna `proyecto` opcional a pendientes — permite categorizar
-- manualmente una tarea por proyecto (TEC / Liquid Solutions / Liverpool)
-- aún si no viene de una fuente externa (Canvas / Jira).
--
-- Las tareas con external_source siguen ganando: Canvas → tec, Jira → liverpool.
-- Para tareas SIN external_source, el frontend usa este campo si está seteado.

BEGIN;

ALTER TABLE public.pendientes
  ADD COLUMN IF NOT EXISTS proyecto TEXT
  CHECK (proyecto IS NULL OR proyecto IN ('tec', 'liquid_solutions', 'liverpool'));

CREATE INDEX IF NOT EXISTS pendientes_proyecto_idx
  ON pendientes(user_id, proyecto)
  WHERE proyecto IS NOT NULL;

COMMIT;
