-- ════════════════════════════════════════════════════════════════
-- FASE 1 — Row Level Security (RLS)
-- ════════════════════════════════════════════════════════════════
-- Estrategia:
--   - Superadmin (rol='superadmin' en `usuarios`) tiene acceso TOTAL.
--   - Usuario normal solo ve filas de su `empresa_id`.
--   - `empresa_integraciones` (contiene secrets de plataformas) es admin-only.
--   - Las operaciones de escritura privilegiadas pasan por las Edge Functions
--     (admin-empresas, admin-usuarios) que usan SERVICE_ROLE y bypassan RLS.
-- ════════════════════════════════════════════════════════════════

-- ── Helper functions ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.usuarios
    WHERE id = auth.uid() AND rol = 'superadmin' AND activo = true
  );
$$;

CREATE OR REPLACE FUNCTION public.current_user_empresa_id()
RETURNS UUID
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT empresa_id FROM public.usuarios WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION public.is_superadmin()           TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.current_user_empresa_id() TO authenticated, anon;

-- ── Enable RLS en todas las tablas ──────────────────────────────
ALTER TABLE public.empresas               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.empresa_integraciones  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campanas_contenido     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.piezas_contenido       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tipos_contenido        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_guiones           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_leads              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospectos             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outreach_logs          ENABLE ROW LEVEL SECURITY;

-- ════════════════════════════════════════════════════════════════
-- empresas
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS empresas_select ON public.empresas;
CREATE POLICY empresas_select ON public.empresas FOR SELECT
  TO authenticated
  USING (public.is_superadmin() OR id = public.current_user_empresa_id());

DROP POLICY IF EXISTS empresas_write_admin ON public.empresas;
CREATE POLICY empresas_write_admin ON public.empresas FOR ALL
  TO authenticated
  USING (public.is_superadmin())
  WITH CHECK (public.is_superadmin());

-- ════════════════════════════════════════════════════════════════
-- usuarios (perfiles)
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS usuarios_select ON public.usuarios;
CREATE POLICY usuarios_select ON public.usuarios FOR SELECT
  TO authenticated
  USING (
    public.is_superadmin()
    OR id = auth.uid()
    OR (empresa_id IS NOT NULL AND empresa_id = public.current_user_empresa_id())
  );

DROP POLICY IF EXISTS usuarios_update_self ON public.usuarios;
CREATE POLICY usuarios_update_self ON public.usuarios FOR UPDATE
  TO authenticated
  USING (public.is_superadmin() OR id = auth.uid())
  WITH CHECK (public.is_superadmin() OR id = auth.uid());

DROP POLICY IF EXISTS usuarios_insert_admin ON public.usuarios;
CREATE POLICY usuarios_insert_admin ON public.usuarios FOR INSERT
  TO authenticated
  WITH CHECK (public.is_superadmin());

DROP POLICY IF EXISTS usuarios_delete_admin ON public.usuarios;
CREATE POLICY usuarios_delete_admin ON public.usuarios FOR DELETE
  TO authenticated
  USING (public.is_superadmin());

-- ════════════════════════════════════════════════════════════════
-- profiles (mismo esquema que usuarios — probablemente tabla legacy)
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS profiles_select ON public.profiles;
CREATE POLICY profiles_select ON public.profiles FOR SELECT
  TO authenticated
  USING (
    public.is_superadmin()
    OR id = auth.uid()
    OR (empresa_id IS NOT NULL AND empresa_id = public.current_user_empresa_id())
  );

DROP POLICY IF EXISTS profiles_write_admin ON public.profiles;
CREATE POLICY profiles_write_admin ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_superadmin())
  WITH CHECK (public.is_superadmin());

-- ════════════════════════════════════════════════════════════════
-- empresa_integraciones — admin-only (contiene api_key, tokens, secrets)
-- ════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS empresa_integraciones_admin ON public.empresa_integraciones;
CREATE POLICY empresa_integraciones_admin ON public.empresa_integraciones FOR ALL
  TO authenticated
  USING (public.is_superadmin())
  WITH CHECK (public.is_superadmin());

-- ════════════════════════════════════════════════════════════════
-- Tablas multitenant (acceso por empresa_id del usuario)
-- ════════════════════════════════════════════════════════════════
DO $$
DECLARE
  t TEXT;
  tenant_tables TEXT[] := ARRAY[
    'campanas_contenido',
    'piezas_contenido',
    'tipos_contenido',
    'chat_guiones',
    'crm_leads',
    'prospectos',
    'outreach_logs'
  ];
BEGIN
  FOREACH t IN ARRAY tenant_tables LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I_tenant_rw ON public.%I', t, t);
    EXECUTE format(
      'CREATE POLICY %I_tenant_rw ON public.%I FOR ALL
         TO authenticated
         USING (public.is_superadmin() OR empresa_id = public.current_user_empresa_id())
         WITH CHECK (public.is_superadmin() OR empresa_id = public.current_user_empresa_id())',
      t, t
    );
  END LOOP;
END $$;
