-- ════════════════════════════════════════════════════════════════
-- Kanban de Team — expansión de la tabla pendientes
-- ════════════════════════════════════════════════════════════════
-- Mismo schema base que pendientes personales, pero con:
--   - Nueva columna asignado_a (responsable, FK a auth.users)
--   - Estados extendidos: pendiente, en_curso, revision, completado, bloqueado
--   - Index para queries por asignado
-- ════════════════════════════════════════════════════════════════

-- 1) Agregar columna `asignado_a` (responsable opcional)
ALTER TABLE public.pendientes
  ADD COLUMN IF NOT EXISTS asignado_a UUID
    REFERENCES auth.users(id) ON DELETE SET NULL;

-- 2) Reescribir CHECK del estado con los 5 estados del kanban
ALTER TABLE public.pendientes
  DROP CONSTRAINT IF EXISTS pendientes_estado_check;

-- Migrar valores antiguos antes del nuevo CHECK
UPDATE public.pendientes
  SET estado = 'en_curso'
  WHERE estado = 'en_progreso';

ALTER TABLE public.pendientes
  ADD CONSTRAINT pendientes_estado_check
  CHECK (estado IN ('pendiente', 'en_curso', 'revision', 'completado', 'bloqueado'));

-- 3) Index para queries por responsable
CREATE INDEX IF NOT EXISTS idx_pendientes_asignado
  ON public.pendientes (asignado_a)
  WHERE asignado_a IS NOT NULL;

-- 4) Index compuesto para queries del kanban (empresa + estado, ordenado)
CREATE INDEX IF NOT EXISTS idx_pendientes_team_kanban
  ON public.pendientes (empresa_id, estado, prioridad)
  WHERE empresa_id IS NOT NULL;

COMMENT ON COLUMN public.pendientes.asignado_a IS
  'Usuario responsable de la tarea (opcional). Para personales, suele ser el mismo user_id; para team, puede ser cualquier miembro de la empresa.';

COMMENT ON COLUMN public.pendientes.estado IS
  'Estados del kanban: pendiente, en_curso, revision, completado, bloqueado';
