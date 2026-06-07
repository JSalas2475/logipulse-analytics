-- ════════════════════════════════════════════════════════════════
-- Política empresa_integraciones — relajar SELECT para usuarios de la
-- misma empresa (no solo admin). Necesario para que marketingStorage y
-- prospectingStorage del cliente puedan leer la configuración sin usar
-- service_role (que ya no vive en el bundle del navegador).
--
-- Las operaciones de escritura siguen siendo admin-only para proteger
-- las credenciales (api_key, tokens) — el admin las configura una vez.
-- ════════════════════════════════════════════════════════════════

-- Borrar la política única existente (ALL → admin-only)
DROP POLICY IF EXISTS empresa_integraciones_admin ON public.empresa_integraciones;

-- SELECT: todos los usuarios autenticados pueden leer las integraciones
-- de su propia empresa (incluidos api_keys/tokens; son las suyas)
CREATE POLICY empresa_integraciones_select ON public.empresa_integraciones FOR SELECT
  TO authenticated
  USING (public.is_superadmin() OR empresa_id = public.current_user_empresa_id());

-- INSERT/UPDATE/DELETE: solo superadmin (vía Edge Function o dashboard)
CREATE POLICY empresa_integraciones_insert_admin ON public.empresa_integraciones FOR INSERT
  TO authenticated
  WITH CHECK (public.is_superadmin());

CREATE POLICY empresa_integraciones_update_admin ON public.empresa_integraciones FOR UPDATE
  TO authenticated
  USING (public.is_superadmin())
  WITH CHECK (public.is_superadmin());

CREATE POLICY empresa_integraciones_delete_admin ON public.empresa_integraciones FOR DELETE
  TO authenticated
  USING (public.is_superadmin());
