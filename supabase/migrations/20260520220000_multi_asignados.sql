-- ════════════════════════════════════════════════════════════════
-- Múltiples responsables por tarea
-- ════════════════════════════════════════════════════════════════
-- Reemplaza `asignado_a` (single UUID) por `asignados` (UUID[]).
-- Mantiene `asignado_a` por compatibilidad hacia atrás (puede ser eliminada
-- en una migración futura una vez que ningún código la lea).
-- ════════════════════════════════════════════════════════════════

-- 1) Nueva columna como array
ALTER TABLE public.pendientes
  ADD COLUMN IF NOT EXISTS asignados UUID[] DEFAULT '{}' NOT NULL;

-- 2) Migrar datos existentes (single → array de 1 elemento)
UPDATE public.pendientes
  SET asignados = ARRAY[asignado_a]
  WHERE asignado_a IS NOT NULL
    AND (asignados IS NULL OR cardinality(asignados) = 0);

-- 3) Index GIN para queries con ANY/CONTAINS sobre el array
CREATE INDEX IF NOT EXISTS idx_pendientes_asignados
  ON public.pendientes USING GIN (asignados);

COMMENT ON COLUMN public.pendientes.asignados IS
  'Array de UUIDs (auth.users.id) de los responsables de la tarea. Reemplaza la columna asignado_a (single).';
