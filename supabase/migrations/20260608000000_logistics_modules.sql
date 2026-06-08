-- LogiPulse Analytics — tablas logísticas Fase 2

BEGIN;

CREATE TABLE IF NOT EXISTS public.carriers (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id    UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  scac          TEXT,
  on_time_pct   NUMERIC(5,2) DEFAULT 0,
  cost_index    NUMERIC(6,2) DEFAULT 100,
  rating        NUMERIC(3,1) DEFAULT 0,
  active        BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.shipments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id      UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  carrier_id      UUID REFERENCES public.carriers(id) ON DELETE SET NULL,
  reference       TEXT NOT NULL,
  origin_city     TEXT,
  dest_city       TEXT,
  status          TEXT NOT NULL DEFAULT 'in_transit'
                  CHECK (status IN ('in_transit', 'delivered', 'delayed', 'at_risk')),
  scheduled_at    TIMESTAMPTZ,
  delivered_at    TIMESTAMPTZ,
  cost_per_mile   NUMERIC(8,2),
  dwell_hours     NUMERIC(6,2),
  on_time         BOOLEAN,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.freight_invoices (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id        UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  carrier_id        UUID REFERENCES public.carriers(id) ON DELETE SET NULL,
  invoice_number    TEXT NOT NULL,
  billed_amount     NUMERIC(12,2) NOT NULL DEFAULT 0,
  audited_amount    NUMERIC(12,2),
  discrepancy_flag  BOOLEAN NOT NULL DEFAULT false,
  period_start      DATE,
  period_end        DATE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.route_alerts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  alert_type  TEXT NOT NULL CHECK (alert_type IN ('weather', 'customs', 'port', 'strike', 'other')),
  severity    TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  region      TEXT,
  title       TEXT NOT NULL,
  message     TEXT,
  active      BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.edi_ingest_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id   UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  source       TEXT NOT NULL,
  records_in   INTEGER NOT NULL DEFAULT 0,
  records_ok   INTEGER NOT NULL DEFAULT 0,
  errors       INTEGER NOT NULL DEFAULT 0,
  latency_ms   INTEGER,
  status       TEXT NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'partial', 'failed')),
  ran_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS carriers_empresa_idx ON public.carriers (empresa_id);
CREATE INDEX IF NOT EXISTS shipments_empresa_idx ON public.shipments (empresa_id);
CREATE INDEX IF NOT EXISTS shipments_status_idx ON public.shipments (empresa_id, status);
CREATE INDEX IF NOT EXISTS freight_invoices_empresa_idx ON public.freight_invoices (empresa_id);
CREATE INDEX IF NOT EXISTS route_alerts_empresa_idx ON public.route_alerts (empresa_id, active);
CREATE INDEX IF NOT EXISTS edi_ingest_logs_empresa_idx ON public.edi_ingest_logs (empresa_id, ran_at DESC);

-- RLS
ALTER TABLE public.carriers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.freight_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.route_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.edi_ingest_logs ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['carriers','shipments','freight_invoices','route_alerts','edi_ingest_logs'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I_tenant_rw ON public.%I', t, t);
    EXECUTE format(
      'CREATE POLICY %I_tenant_rw ON public.%I FOR ALL TO authenticated
       USING (public.is_superadmin() OR empresa_id = public.current_user_empresa_id())
       WITH CHECK (public.is_superadmin() OR empresa_id = public.current_user_empresa_id())',
      t, t
    );
  END LOOP;
END $$;

COMMIT;
