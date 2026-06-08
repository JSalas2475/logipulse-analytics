-- chat_guiones necesita empresa_id para políticas RLS multitenant.

ALTER TABLE public.chat_guiones
  ADD COLUMN IF NOT EXISTS empresa_id UUID REFERENCES public.empresas(id) ON DELETE CASCADE;

UPDATE public.chat_guiones cg
SET empresa_id = cc.empresa_id
FROM public.campanas_contenido cc
WHERE cg.campana_id = cc.id
  AND cg.empresa_id IS NULL;
