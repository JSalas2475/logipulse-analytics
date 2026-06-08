-- Pre-fill LogiPulse AI context for NorthLine Logistics demo tenant

UPDATE public.empresas
SET contexto_ia = jsonb_build_object(
  'descripcion', 'Regional LTL carrier hubbed in Dallas. Focus on Gulf Coast and Midwest lanes.',
  'flota', '120 tractors, dry van and reefer',
  'lanes', 'Dallas–Chicago, Laredo–Detroit, Houston–Atlanta, Phoenix–Denver',
  'carriers', 'SwiftLine Freight, Gulf Haul Inc, Midwest Express',
  'compliance', 'CTPAT, commercial crossings at Laredo, USMCA documentation',
  'tono', 'Operational'
)
WHERE nombre = 'NorthLine Logistics'
  AND (contexto_ia IS NULL OR contexto_ia = '{}'::jsonb OR (contexto_ia->>'descripcion') IS NULL);
