-- ════════════════════════════════════════════════════════════════
-- Subtareas (checklist) por pendiente
-- ════════════════════════════════════════════════════════════════
-- Cada pendiente puede tener un checklist interno. Se guarda como JSONB
-- array con estructura: [{ id, titulo, completado, orden }].
-- El front calcula el % de progreso para la barra inferior de la card.
-- ════════════════════════════════════════════════════════════════

ALTER TABLE public.pendientes
  ADD COLUMN IF NOT EXISTS subtareas JSONB DEFAULT '[]'::JSONB NOT NULL;

COMMENT ON COLUMN public.pendientes.subtareas IS
  'Array JSONB de subtareas: [{ id, titulo, completado, orden }]. Progreso se calcula como completed/total.';
