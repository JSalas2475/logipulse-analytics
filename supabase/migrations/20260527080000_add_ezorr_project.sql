-- Añade 'ezorr' como valor válido del campo proyecto (temas personales del user).
BEGIN;

ALTER TABLE public.pendientes
  DROP CONSTRAINT IF EXISTS pendientes_proyecto_check;

ALTER TABLE public.pendientes
  ADD CONSTRAINT pendientes_proyecto_check
  CHECK (proyecto IS NULL OR proyecto IN ('tec', 'liquid_solutions', 'liverpool', 'ezorr'));

COMMIT;
