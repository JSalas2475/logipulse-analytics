-- ════════════════════════════════════════════════════════════════
-- external_dismissals — "tombstones" para tareas externas borradas
-- ════════════════════════════════════════════════════════════════
--
-- Problema: cuando el usuario borra manualmente una tarea sincronizada de
-- Jira o Canvas, el siguiente run del sync (cada 4h) la vuelve a insertar
-- porque sigue activa en el sistema origen. El upsert es ciego — no sabe
-- que el user ya dijo "no quiero esto en mi kanban".
--
-- Solución: registramos (user_id, external_source, external_id) cada vez
-- que se borra una tarea con `external_source` set. El sync consulta esta
-- tabla y filtra antes del upsert. Es idempotente: si el user no la borró,
-- no hay row aquí y el sync hace su trabajo normal.
--
-- Para "restaurar" una dismissed task: DELETE FROM external_dismissals
-- WHERE user_id = X AND external_id = Y. Próximo sync la trae de vuelta.

CREATE TABLE IF NOT EXISTS public.external_dismissals (
  user_id         uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  external_source text        NOT NULL,
  external_id     text        NOT NULL,
  dismissed_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, external_source, external_id)
);

CREATE INDEX IF NOT EXISTS external_dismissals_source_idx
  ON public.external_dismissals (external_source, user_id);

COMMENT ON TABLE public.external_dismissals IS
  'Registra tareas externas (Jira/Canvas) que el user borró manualmente para que el sync no las re-importe. Una row por (user, fuente, id).';

-- ── RLS ──────────────────────────────────────────────────────────
ALTER TABLE public.external_dismissals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS external_dismissals_select ON public.external_dismissals;
CREATE POLICY external_dismissals_select ON public.external_dismissals FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_superadmin());

DROP POLICY IF EXISTS external_dismissals_delete_self ON public.external_dismissals;
CREATE POLICY external_dismissals_delete_self ON public.external_dismissals FOR DELETE
  TO authenticated
  USING (user_id = auth.uid() OR public.is_superadmin());

-- Solo el trigger (SECURITY DEFINER) y el service_role pueden INSERT.
-- No exponemos un INSERT policy para evitar que el frontend cree filas raras.

-- ── Trigger automático al borrar pendientes ──────────────────────
-- Cuando se borra una tarea con external_source IS NOT NULL, registramos
-- el dismissal de forma atómica (mismo tx que el DELETE). El cliente solo
-- hace `DELETE FROM pendientes` como siempre — no necesita saber nada.
CREATE OR REPLACE FUNCTION public.tombstone_external_on_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public, pg_temp
AS $$
BEGIN
  IF OLD.external_source IS NOT NULL
     AND OLD.external_id IS NOT NULL
     AND OLD.user_id IS NOT NULL
  THEN
    INSERT INTO public.external_dismissals (user_id, external_source, external_id)
    VALUES (OLD.user_id, OLD.external_source, OLD.external_id)
    ON CONFLICT (user_id, external_source, external_id) DO NOTHING;
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS pendientes_external_dismiss_on_delete ON public.pendientes;
CREATE TRIGGER pendientes_external_dismiss_on_delete
  AFTER DELETE ON public.pendientes
  FOR EACH ROW
  EXECUTE FUNCTION public.tombstone_external_on_delete();
