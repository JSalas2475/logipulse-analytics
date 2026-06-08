-- Redwood Logistics tenant — enterprise data target after Snowflake sync

DO $$
DECLARE v_empresa UUID;
BEGIN
  SELECT id INTO v_empresa FROM public.empresas WHERE nombre = 'Redwood Logistics' LIMIT 1;

  IF v_empresa IS NULL THEN
    INSERT INTO public.empresas (nombre, ciudad, industria, modulos, estado)
    VALUES (
      'Redwood Logistics',
      'Laredo, TX',
      'Cross-border freight & 3PL',
      ARRAY['FIN','LGL','DPM','ia','integraciones']::text[],
      'activa'
    )
    RETURNING id INTO v_empresa;
  ELSE
    UPDATE public.empresas
    SET modulos = ARRAY['FIN','LGL','DPM','ia','integraciones']::text[],
        ciudad = COALESCE(ciudad, 'Laredo, TX'),
        industria = COALESCE(industria, 'Cross-border freight & 3PL')
    WHERE id = v_empresa;
  END IF;

  UPDATE public.empresas
  SET contexto_ia = jsonb_build_object(
    'descripcion', 'Cross-border 3PL specializing in US-Mexico lanes. Data synced from Snowflake Redwood warehouse.',
    'flota', '200+ power units, dry van and reefer, CTPAT-certified yards',
    'lanes', 'Laredo–Detroit, Laredo–Chicago, Houston–Monterrey, Dallas–Mexico City',
    'carriers', 'Enterprise carrier network from Redwood analytics feed',
    'compliance', 'CTPAT, USMCA, FDA prior notice for produce lanes',
    'tono', 'Operational'
  )
  WHERE id = v_empresa
    AND (contexto_ia IS NULL OR contexto_ia = '{}'::jsonb OR (contexto_ia->>'descripcion') IS NULL);
END $$;
