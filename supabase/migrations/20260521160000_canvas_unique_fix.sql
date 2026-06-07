-- Fix: el INDEX parcial no es elegible para ON CONFLICT en Postgres.
-- Cambiamos a un UNIQUE CONSTRAINT regular (NULLs son distintos por default,
-- así que las pendientes manuales sin external_source no se ven afectadas).

BEGIN;

DROP INDEX IF EXISTS public.pendientes_external_uniq;

ALTER TABLE public.pendientes
  ADD CONSTRAINT pendientes_external_uniq
  UNIQUE (user_id, external_source, external_id);

COMMIT;
