-- Posición manual dentro de una columna del Kanban.
--
-- Comportamiento:
--   - posicion IS NULL → auto-sort por (prioridad, fecha) — comportamiento default
--   - posicion NOT NULL → orden manual, ASC (0 = arriba). Las cards pinned aparecen
--                         siempre por encima de las auto-sorteadas en su columna.
--
-- Cuando el usuario arrastra una card dentro de la misma columna, el frontend
-- recalcula posiciones secuenciales (0, 1, 2…) para TODAS las cards de la columna
-- y manda un bulk update. Así el orden manual "se queda".

ALTER TABLE public.pendientes
  ADD COLUMN IF NOT EXISTS posicion integer;

-- Index para que el ORDER BY posicion sea rápido por columna
CREATE INDEX IF NOT EXISTS pendientes_estado_posicion_idx
  ON public.pendientes (estado, posicion NULLS LAST);

COMMENT ON COLUMN public.pendientes.posicion IS
  'Posición manual dentro de la columna (estado). NULL = auto-sort por prioridad+fecha. Cuando el user arrastra cards, se asignan secuencialmente 0,1,2,... a toda la columna.';
