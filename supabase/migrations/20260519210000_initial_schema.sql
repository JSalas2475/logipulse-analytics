-- ════════════════════════════════════════════════════════════════
-- LogiPulse Analytics — schema base (greenfield Capstone)
-- Tablas core que faltaban en el ZIP original (solo había ALTERs/RLS).
-- ════════════════════════════════════════════════════════════════

BEGIN;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ── empresas ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.empresas (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre              TEXT NOT NULL,
  ciudad              TEXT,
  industria           TEXT,
  modulos_habilitados TEXT[] NOT NULL DEFAULT '{}',
  color_primario      TEXT DEFAULT '#0ea5e9',
  logo_dark           TEXT,
  logo_light          TEXT,
  estado              TEXT NOT NULL DEFAULT 'activa'
                      CHECK (estado IN ('activa', 'inactiva')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS empresas_set_updated_at ON public.empresas;
CREATE TRIGGER empresas_set_updated_at
  BEFORE UPDATE ON public.empresas
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── usuarios (perfil app ↔ auth.users) ──────────────────────────
CREATE TABLE IF NOT EXISTS public.usuarios (
  id                  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email               TEXT,
  nombre              TEXT NOT NULL,
  rol                 TEXT NOT NULL DEFAULT 'usuario'
                      CHECK (rol IN ('superadmin', 'admin', 'usuario')),
  empresa_id          UUID REFERENCES public.empresas(id) ON DELETE SET NULL,
  empresa_nombre      TEXT,
  modulos_asignados   TEXT[] NOT NULL DEFAULT '{}',
  activo              BOOLEAN NOT NULL DEFAULT true,
  theme               TEXT NOT NULL DEFAULT 'dark'
                      CHECK (theme IN ('dark', 'light')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS usuarios_empresa_id_idx ON public.usuarios (empresa_id);

DROP TRIGGER IF EXISTS usuarios_set_updated_at ON public.usuarios;
CREATE TRIGGER usuarios_set_updated_at
  BEFORE UPDATE ON public.usuarios
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── profiles (legacy — RLS la referencia) ───────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id                  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email               TEXT,
  nombre              TEXT NOT NULL,
  rol                 TEXT NOT NULL DEFAULT 'usuario'
                      CHECK (rol IN ('superadmin', 'admin', 'usuario')),
  empresa_id          UUID REFERENCES public.empresas(id) ON DELETE SET NULL,
  empresa_nombre      TEXT,
  modulos_asignados   TEXT[] NOT NULL DEFAULT '{}',
  activo              BOOLEAN NOT NULL DEFAULT true,
  theme               TEXT NOT NULL DEFAULT 'dark'
                      CHECK (theme IN ('dark', 'light')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── integraciones por empresa ───────────────────────────────────
CREATE TABLE IF NOT EXISTS public.empresa_integraciones (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id    UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  plataforma    TEXT NOT NULL,
  api_key       TEXT,
  api_secret    TEXT,
  access_token  TEXT,
  webhook_url   TEXT,
  activa        BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (empresa_id, plataforma)
);

-- ── marketing / CRM ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.campanas_contenido (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id      UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  nombre          TEXT NOT NULL,
  semana_inicio   DATE,
  tema_principal  TEXT,
  guion_longform  TEXT,
  estado          TEXT NOT NULL DEFAULT 'borrador',
  created_by      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.piezas_contenido (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campana_id        UUID NOT NULL REFERENCES public.campanas_contenido(id) ON DELETE CASCADE,
  empresa_id        UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  tipo              TEXT NOT NULL,
  plataformas       TEXT[] NOT NULL DEFAULT '{}',
  fecha_publicacion TIMESTAMPTZ,
  estado            TEXT NOT NULL DEFAULT 'pendiente',
  titulo            TEXT,
  caption           TEXT,
  archivo_url       TEXT,
  archivo_nombre    TEXT,
  archivo_tipo      TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tipos_contenido (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  nombre      TEXT NOT NULL,
  color       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.chat_guiones (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campana_id  UUID NOT NULL REFERENCES public.campanas_contenido(id) ON DELETE CASCADE,
  empresa_id  UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  rol         TEXT NOT NULL CHECK (rol IN ('user', 'assistant', 'system')),
  contenido   TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.crm_leads (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id       UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  nombre           TEXT NOT NULL,
  empresa_contacto TEXT,
  contacto_nombre  TEXT,
  etapa            TEXT,
  prioridad        TEXT,
  estado           TEXT,
  vendedor         TEXT,
  notas            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.prospectos (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id    UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  nombre        TEXT NOT NULL,
  cargo         TEXT,
  empresa       TEXT,
  ubicacion     TEXT,
  linkedin_url  TEXT,
  email         TEXT,
  telefono      TEXT,
  fuente        TEXT DEFAULT 'manual',
  query_usada   TEXT,
  snippet       TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.outreach_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id    UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  prospecto_id  UUID REFERENCES public.prospectos(id) ON DELETE SET NULL,
  canal         TEXT NOT NULL,
  mensaje       TEXT,
  estado        TEXT NOT NULL DEFAULT 'enviado',
  metadata      JSONB DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMIT;
