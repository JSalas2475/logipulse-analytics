-- Agrega columna link_url a pendientes para que el usuario pueda
-- adjuntar manualmente un link a cualquier tarea (Drive, Notion,
-- Figma, Hostinger, etc.) y abrirlo con un botón desde la TaskCard.
--
-- Es independiente de external_url (que sigue siendo "propiedad" del
-- sync automático Canvas/Jira). Una tarea puede tener:
--   - solo link_url        → manual (botón "Abrir link")
--   - solo external_url    → sincronizada (botón "Ver en Canvas/Jira")
--   - ambos                → muestra los dos botones

ALTER TABLE public.pendientes
  ADD COLUMN IF NOT EXISTS link_url text;

COMMENT ON COLUMN public.pendientes.link_url IS
  'URL manual adjuntada por el usuario (Drive, Notion, etc.). Distinto de external_url, que viene de sincronizaciones automáticas (Canvas / Jira).';
