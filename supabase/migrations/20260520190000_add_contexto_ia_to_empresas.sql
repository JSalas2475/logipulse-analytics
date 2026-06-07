-- ════════════════════════════════════════════════════════════════
-- Añade la columna contexto_ia a empresas
-- ════════════════════════════════════════════════════════════════
-- Esta columna almacena el contexto de IA (descripcion, servicios,
-- audiencia, tono) que se inyecta al system prompt de Claude.
-- Tipo JSONB para flexibilidad.
-- ════════════════════════════════════════════════════════════════

ALTER TABLE public.empresas
  ADD COLUMN IF NOT EXISTS contexto_ia JSONB DEFAULT NULL;

COMMENT ON COLUMN public.empresas.contexto_ia IS
  'Contexto de la empresa para personalizar respuestas de IA. Estructura: { descripcion, servicios, audiencia, tono }';
