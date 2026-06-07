-- ════════════════════════════════════════════════════════════════
-- Tabla pendientes — sirve tanto para Personal como para Team
-- ════════════════════════════════════════════════════════════════
-- Personal: empresa_id IS NULL → solo el dueño lo ve
-- Team:     empresa_id NOT NULL → todos los de la misma empresa lo ven
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.pendientes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  empresa_id  UUID REFERENCES public.empresas(id) ON DELETE CASCADE,
  titulo      TEXT NOT NULL,
  descripcion TEXT,
  prioridad   TEXT NOT NULL DEFAULT 'medium'
              CHECK (prioridad IN ('low', 'medium', 'high', 'urgent')),
  fecha       DATE,
  estado      TEXT NOT NULL DEFAULT 'pendiente'
              CHECK (estado IN ('pendiente', 'en_progreso', 'completado')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pendientes_user        ON public.pendientes (user_id);
CREATE INDEX IF NOT EXISTS idx_pendientes_empresa     ON public.pendientes (empresa_id)
  WHERE empresa_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pendientes_estado      ON public.pendientes (estado);
CREATE INDEX IF NOT EXISTS idx_pendientes_prioridad   ON public.pendientes (prioridad);

-- Trigger para actualizar updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS pendientes_set_updated_at ON public.pendientes;
CREATE TRIGGER pendientes_set_updated_at
  BEFORE UPDATE ON public.pendientes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ════════════════════════════════════════════════════════════════
-- RLS
-- ════════════════════════════════════════════════════════════════
ALTER TABLE public.pendientes ENABLE ROW LEVEL SECURITY;

-- SELECT: superadmin, dueño, o miembros de la misma empresa (para team)
DROP POLICY IF EXISTS pendientes_select ON public.pendientes;
CREATE POLICY pendientes_select ON public.pendientes FOR SELECT
  TO authenticated
  USING (
    public.is_superadmin()
    OR user_id = auth.uid()
    OR (empresa_id IS NOT NULL AND empresa_id = public.current_user_empresa_id())
  );

-- INSERT: el usuario debe ser el dueño; si es team, debe ser de su empresa
DROP POLICY IF EXISTS pendientes_insert ON public.pendientes;
CREATE POLICY pendientes_insert ON public.pendientes FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND (empresa_id IS NULL OR empresa_id = public.current_user_empresa_id())
  );

-- UPDATE: dueño, o cualquier miembro de la empresa si es pendiente team
DROP POLICY IF EXISTS pendientes_update ON public.pendientes;
CREATE POLICY pendientes_update ON public.pendientes FOR UPDATE
  TO authenticated
  USING (
    user_id = auth.uid()
    OR (empresa_id IS NOT NULL AND empresa_id = public.current_user_empresa_id())
  )
  WITH CHECK (
    user_id = auth.uid()
    OR (empresa_id IS NOT NULL AND empresa_id = public.current_user_empresa_id())
  );

-- DELETE: solo el dueño puede borrar (también pendientes team que él creó)
DROP POLICY IF EXISTS pendientes_delete ON public.pendientes;
CREATE POLICY pendientes_delete ON public.pendientes FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

COMMENT ON TABLE public.pendientes IS
  'Pendientes/tareas. Si empresa_id IS NULL es personal (solo dueño); si NOT NULL es del equipo (toda la empresa lo ve).';
