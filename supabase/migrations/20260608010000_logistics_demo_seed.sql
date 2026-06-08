-- Demo seed — NorthLine Logistics (crear empresa si no existe)

DO $$
DECLARE
  v_empresa UUID;
BEGIN
  SELECT id INTO v_empresa FROM public.empresas WHERE nombre = 'NorthLine Logistics' LIMIT 1;

  IF v_empresa IS NULL THEN
    INSERT INTO public.empresas (nombre, ciudad, industria, modulos_habilitados, estado)
    VALUES ('NorthLine Logistics', 'Dallas, TX', 'Transporte y Logística', ARRAY['FIN','LGL','DPM','ia','integraciones']::text[], 'activa')
    RETURNING id INTO v_empresa;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.carriers WHERE empresa_id = v_empresa LIMIT 1) THEN
    INSERT INTO public.carriers (empresa_id, name, scac, on_time_pct, cost_index, rating) VALUES
      (v_empresa, 'SwiftLine Freight', 'SWFT', 96.2, 98.5, 4.6),
      (v_empresa, 'Gulf Haul Inc', 'GULF', 91.8, 102.3, 4.1),
      (v_empresa, 'Midwest Express', 'MWEX', 88.4, 105.1, 3.8);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.shipments WHERE empresa_id = v_empresa LIMIT 1) THEN
    INSERT INTO public.shipments (empresa_id, carrier_id, reference, origin_city, dest_city, status, cost_per_mile, dwell_hours, on_time, scheduled_at)
    SELECT v_empresa, c.id, 'SHP-' || substr(md5(c.name || random()::text), 1, 8),
      'Dallas, TX', 'Chicago, IL',
      CASE (random()*3)::int WHEN 0 THEN 'delayed' WHEN 1 THEN 'at_risk' ELSE 'in_transit' END,
      2.15 + random(), 4 + random()*20,
      random() > 0.15, now() - (random()*72 || ' hours')::interval
    FROM public.carriers c WHERE c.empresa_id = v_empresa LIMIT 3;

    INSERT INTO public.shipments (empresa_id, reference, origin_city, dest_city, status, cost_per_mile, dwell_hours, on_time, delivered_at)
    VALUES
      (v_empresa, 'SHP-DEMO001', 'Houston, TX', 'Atlanta, GA', 'delivered', 2.08, 6.2, true, now() - interval '2 days'),
      (v_empresa, 'SHP-DEMO002', 'Laredo, TX', 'Detroit, MI', 'delivered', 2.31, 8.1, true, now() - interval '1 day'),
      (v_empresa, 'SHP-DEMO003', 'Phoenix, AZ', 'Denver, CO', 'delayed', 2.44, 22.5, false, NULL),
      (v_empresa, 'SHP-DEMO004', 'Miami, FL', 'Charlotte, NC', 'at_risk', 2.19, 14.0, false, NULL);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.freight_invoices WHERE empresa_id = v_empresa LIMIT 1) THEN
    INSERT INTO public.freight_invoices (empresa_id, carrier_id, invoice_number, billed_amount, audited_amount, discrepancy_flag, period_start, period_end)
    SELECT v_empresa, c.id, 'INV-' || upper(substr(c.scac,1,4)) || '-2026Q1',
      45000 + random()*20000, 44000 + random()*18000, random() > 0.5, '2026-01-01', '2026-03-31'
    FROM public.carriers c WHERE c.empresa_id = v_empresa;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.route_alerts WHERE empresa_id = v_empresa LIMIT 1) THEN
    INSERT INTO public.route_alerts (empresa_id, alert_type, severity, region, title, message) VALUES
      (v_empresa, 'weather', 'high', 'Gulf Coast', 'Tormenta tropical — retrasos en Houston', 'Ventas superiores a 45 mph en corredor I-10.'),
      (v_empresa, 'customs', 'medium', 'Laredo', 'Inspección aduanal extendida', 'Tiempos de cruce +4h en puente comercial.'),
      (v_empresa, 'port', 'critical', 'Los Angeles', 'Congestión en terminal LA/LB', 'Dwell time promedio 6.2 días.'),
      (v_empresa, 'strike', 'low', 'Midwest', 'Negociación sindical en curso', 'Monitoreo preventivo en hubs Chicago.');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.edi_ingest_logs WHERE empresa_id = v_empresa LIMIT 1) THEN
    INSERT INTO public.edi_ingest_logs (empresa_id, source, records_in, records_ok, errors, latency_ms, status, ran_at) VALUES
      (v_empresa, 'EDI-214', 1240, 1238, 2, 842, 'partial', now() - interval '2 hours'),
      (v_empresa, 'EDI-210', 890, 890, 0, 620, 'success', now() - interval '4 hours'),
      (v_empresa, 'TMS-API', 320, 310, 10, 1100, 'partial', now() - interval '6 hours'),
      (v_empresa, 'WMS-Feed', 560, 560, 0, 480, 'success', now() - interval '8 hours');
  END IF;
END $$;
