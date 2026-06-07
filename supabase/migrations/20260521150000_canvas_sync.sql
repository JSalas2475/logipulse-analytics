-- ─────────────────────────────────────────────────────────────────
-- Canvas (Tec experiencia21) sync — soporte de DB
--
-- 3 tablas nuevas:
--   * canvas_otp_requests   → el servicio publica aquí cuando necesita OTP
--   * canvas_otp_responses  → el usuario teclea OTP en Flow, se guarda aquí
--   * canvas_sync_log       → histórico de cada corrida (para UI "última sync")
--
-- 3 columnas nuevas en `pendientes` para identificar tareas sincronizadas
-- desde un sistema externo (Canvas, en este caso).
--
-- Realtime publication para canvas_otp_requests → la UI escucha INSERT y
-- abre el modal de OTP automáticamente.
-- ─────────────────────────────────────────────────────────────────

BEGIN;

-- ── canvas_otp_requests ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.canvas_otp_requests (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at  TIMESTAMPTZ,
  status       TEXT NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending','submitted','timeout','cancelled')),
  hint         TEXT
);

CREATE INDEX IF NOT EXISTS canvas_otp_requests_pending_idx
  ON canvas_otp_requests(user_id, status, created_at DESC)
  WHERE status = 'pending';

-- ── canvas_otp_responses ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.canvas_otp_responses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id  UUID NOT NULL UNIQUE REFERENCES canvas_otp_requests(id) ON DELETE CASCADE,
  code        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── canvas_sync_log ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.canvas_sync_log (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  started_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at   TIMESTAMPTZ,
  status        TEXT NOT NULL DEFAULT 'running'
                CHECK (status IN ('running','success','error','otp_timeout')),
  items_synced  INTEGER DEFAULT 0,
  items_updated INTEGER DEFAULT 0,
  error_message TEXT
);

CREATE INDEX IF NOT EXISTS canvas_sync_log_user_idx
  ON canvas_sync_log(user_id, started_at DESC);

-- ── Columnas en pendientes ───────────────────────────────────────
ALTER TABLE public.pendientes
  ADD COLUMN IF NOT EXISTS external_source TEXT,
  ADD COLUMN IF NOT EXISTS external_id     TEXT,
  ADD COLUMN IF NOT EXISTS external_url    TEXT;

-- UNIQUE para idempotencia del UPSERT en el servicio
CREATE UNIQUE INDEX IF NOT EXISTS pendientes_external_uniq
  ON pendientes(user_id, external_source, external_id)
  WHERE external_source IS NOT NULL;

-- ── Realtime para que la UI escuche INSERT de OTP requests ──────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'canvas_otp_requests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.canvas_otp_requests;
  END IF;
END $$;

ALTER TABLE canvas_otp_requests REPLICA IDENTITY FULL;

-- ── RLS ──────────────────────────────────────────────────────────
ALTER TABLE canvas_otp_requests  ENABLE ROW LEVEL SECURITY;
ALTER TABLE canvas_otp_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE canvas_sync_log       ENABLE ROW LEVEL SECURITY;

-- Solo el dueño puede leer/listar sus propios requests
DROP POLICY IF EXISTS "canvas_otp_requests_owner_select" ON canvas_otp_requests;
CREATE POLICY "canvas_otp_requests_owner_select" ON canvas_otp_requests
  FOR SELECT USING (auth.uid() = user_id);

-- Solo el dueño puede actualizar (cancelar) sus requests desde la UI
DROP POLICY IF EXISTS "canvas_otp_requests_owner_update" ON canvas_otp_requests;
CREATE POLICY "canvas_otp_requests_owner_update" ON canvas_otp_requests
  FOR UPDATE USING (auth.uid() = user_id);

-- Solo el dueño del request puede INSERT en responses
DROP POLICY IF EXISTS "canvas_otp_responses_owner_insert" ON canvas_otp_responses;
CREATE POLICY "canvas_otp_responses_owner_insert" ON canvas_otp_responses
  FOR INSERT WITH CHECK (
    auth.uid() = (SELECT user_id FROM canvas_otp_requests WHERE id = request_id)
  );

DROP POLICY IF EXISTS "canvas_otp_responses_owner_select" ON canvas_otp_responses;
CREATE POLICY "canvas_otp_responses_owner_select" ON canvas_otp_responses
  FOR SELECT USING (
    auth.uid() = (SELECT user_id FROM canvas_otp_requests WHERE id = request_id)
  );

DROP POLICY IF EXISTS "canvas_sync_log_owner_select" ON canvas_sync_log;
CREATE POLICY "canvas_sync_log_owner_select" ON canvas_sync_log
  FOR SELECT USING (auth.uid() = user_id);

-- El servicio canvas-sync usa SUPABASE_SERVICE_ROLE → bypassea RLS

COMMIT;
