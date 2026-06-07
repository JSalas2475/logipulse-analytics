-- Convierte link_url (single) → links text[] (array) para que el user
-- pueda adjuntar VARIOS links a una misma tarea y abrirlos todos de un click.
--
-- Migración no destructiva: copia el contenido existente al array nuevo
-- antes de eliminar la columna vieja.

-- 1) Nueva columna array
ALTER TABLE public.pendientes
  ADD COLUMN IF NOT EXISTS links text[] NOT NULL DEFAULT '{}'::text[];

-- 2) Migrar datos existentes (si los hay)
UPDATE public.pendientes
   SET links = ARRAY[link_url]
 WHERE link_url IS NOT NULL
   AND length(trim(link_url)) > 0
   AND (links IS NULL OR cardinality(links) = 0);

-- 3) Eliminar la columna vieja
ALTER TABLE public.pendientes
  DROP COLUMN IF EXISTS link_url;

COMMENT ON COLUMN public.pendientes.links IS
  'Links manuales adjuntados por el usuario (Drive, Notion, Figma, etc.). Array porque una tarea puede tener varios recursos relacionados. Distinto de external_url, que viene de sincronizaciones automáticas (Canvas / Jira).';
