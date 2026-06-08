#!/usr/bin/env node
/**
 * Stage 2: Personal Snowflake LOGIPULSE_CAPSTONE → Supabase ops tables (Redwood Logistics tenant)
 */
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'
import { envPrefix, createConnection, execute } from './sf-client.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const mapping = JSON.parse(readFileSync(resolve(__dirname, 'mapping.json'), 'utf8'))
const schema = mapping.schema

const VALID_STATUS = new Set(['in_transit', 'delivered', 'delayed', 'at_risk'])
const VALID_ALERT = new Set(['weather', 'customs', 'port', 'strike', 'other'])
const VALID_SEVERITY = new Set(['low', 'medium', 'high', 'critical'])
const VALID_EDI_STATUS = new Set(['success', 'partial', 'failed'])

function normStatus(v) {
  const s = String(v ?? 'in_transit').toLowerCase().replace(/\s+/g, '_')
  return VALID_STATUS.has(s) ? s : 'in_transit'
}

function normAlert(v) {
  const s = String(v ?? 'other').toLowerCase()
  return VALID_ALERT.has(s) ? s : 'other'
}

function normSeverity(v) {
  const s = String(v ?? 'medium').toLowerCase()
  return VALID_SEVERITY.has(s) ? s : 'medium'
}

function normEdiStatus(v) {
  const s = String(v ?? 'success').toLowerCase()
  return VALID_EDI_STATUS.has(s) ? s : 'success'
}

function loadEnv() {
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const tenant = process.env.SNOWFLAKE_SYNC_TENANT ?? 'Redwood Logistics'
  if (!url || !key) {
    console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local')
    process.exit(1)
  }
  return { url, key, tenant }
}

async function fetchSfTable(conn, table) {
  return execute(conn, `SELECT * FROM ${schema}.${table}`)
}

async function main() {
  const { url, key, tenant } = loadEnv()
  const supabase = createClient(url, key, { auth: { persistSession: false } })

  const { data: empresa, error: empErr } = await supabase
    .from('empresas')
    .select('id')
    .eq('nombre', tenant)
    .maybeSingle()

  if (empErr || !empresa) {
    console.error(`Tenant "${tenant}" not found. Run: npm run db:push`)
    process.exit(1)
  }

  const empresaId = empresa.id
  const personal = envPrefix('SNOWFLAKE_PERSONAL')
  const conn = await createConnection(personal)

  console.log(`Clearing ops data for ${tenant}…`)
  for (const t of ['edi_ingest_logs', 'route_alerts', 'freight_invoices', 'shipments', 'carriers']) {
    await supabase.from(t).delete().eq('empresa_id', empresaId)
  }

  const sfCarriers = await fetchSfTable(conn, 'CARRIERS')
  const carrierByScac = new Map()

  for (const row of sfCarriers) {
    const scac = row.SCAC ?? row.scac
    const { data, error } = await supabase
      .from('carriers')
      .insert({
        empresa_id: empresaId,
        name: row.NAME ?? row.name ?? 'Unknown',
        scac,
        on_time_pct: Number(row.ON_TIME_PCT ?? row.on_time_pct ?? 0),
        cost_index: Number(row.COST_INDEX ?? row.cost_index ?? 100),
        rating: Number(row.RATING ?? row.rating ?? 0),
        active: row.ACTIVE ?? row.active ?? true,
      })
      .select('id, scac')
      .single()
    if (error) throw error
    if (scac) carrierByScac.set(String(scac).toUpperCase(), data.id)
  }
  console.log(`  ✓ ${sfCarriers.length} carriers`)

  const sfShipments = await fetchSfTable(conn, 'SHIPMENTS')
  for (const row of sfShipments) {
    const scac = String(row.CARRIER_SCAC ?? row.carrier_scac ?? '').toUpperCase()
    const { error } = await supabase.from('shipments').insert({
      empresa_id: empresaId,
      carrier_id: carrierByScac.get(scac) ?? null,
      reference: row.REFERENCE ?? row.reference ?? `SHP-${Date.now()}`,
      origin_city: row.ORIGIN_CITY ?? row.origin_city,
      dest_city: row.DEST_CITY ?? row.dest_city,
      status: normStatus(row.STATUS ?? row.status),
      scheduled_at: row.SCHEDULED_AT ?? row.scheduled_at,
      delivered_at: row.DELIVERED_AT ?? row.delivered_at,
      cost_per_mile: row.COST_PER_MILE ?? row.cost_per_mile,
      dwell_hours: row.DWELL_HOURS ?? row.dwell_hours,
      on_time: row.ON_TIME ?? row.on_time,
    })
    if (error) throw error
  }
  console.log(`  ✓ ${sfShipments.length} shipments`)

  const sfInvoices = await fetchSfTable(conn, 'FREIGHT_INVOICES')
  for (const row of sfInvoices) {
    const scac = String(row.CARRIER_SCAC ?? row.carrier_scac ?? '').toUpperCase()
    const { error } = await supabase.from('freight_invoices').insert({
      empresa_id: empresaId,
      carrier_id: carrierByScac.get(scac) ?? null,
      invoice_number: row.INVOICE_NUMBER ?? row.invoice_number,
      billed_amount: row.BILLED_AMOUNT ?? row.billed_amount ?? 0,
      audited_amount: row.AUDITED_AMOUNT ?? row.audited_amount,
      discrepancy_flag: row.DISCREPANCY_FLAG ?? row.discrepancy_flag ?? false,
      period_start: row.PERIOD_START ?? row.period_start,
      period_end: row.PERIOD_END ?? row.period_end,
    })
    if (error) throw error
  }
  console.log(`  ✓ ${sfInvoices.length} freight invoices`)

  const sfAlerts = await fetchSfTable(conn, 'ROUTE_ALERTS')
  for (const row of sfAlerts) {
    const { error } = await supabase.from('route_alerts').insert({
      empresa_id: empresaId,
      alert_type: normAlert(row.ALERT_TYPE ?? row.alert_type),
      severity: normSeverity(row.SEVERITY ?? row.severity),
      region: row.REGION ?? row.region,
      title: row.TITLE ?? row.title ?? 'Alert',
      message: row.MESSAGE ?? row.message,
      active: row.ACTIVE ?? row.active ?? true,
    })
    if (error) throw error
  }
  console.log(`  ✓ ${sfAlerts.length} route alerts`)

  const sfEdi = await fetchSfTable(conn, 'EDI_INGEST_LOGS')
  for (const row of sfEdi) {
    const { error } = await supabase.from('edi_ingest_logs').insert({
      empresa_id: empresaId,
      source: row.SOURCE ?? row.source ?? 'snowflake-personal',
      records_in: Number(row.RECORDS_IN ?? row.records_in ?? 0),
      records_ok: Number(row.RECORDS_OK ?? row.records_ok ?? 0),
      errors: Number(row.ERRORS ?? row.errors ?? 0),
      latency_ms: row.LATENCY_MS ?? row.latency_ms,
      status: normEdiStatus(row.STATUS ?? row.status),
      ran_at: row.RAN_AT ?? row.ran_at ?? new Date().toISOString(),
    })
    if (error) throw error
  }

  const totalSynced = sfCarriers.length + sfShipments.length + sfAlerts.length
  await supabase.from('edi_ingest_logs').insert({
    empresa_id: empresaId,
    source: 'snowflake-personal',
    records_in: totalSynced,
    records_ok: totalSynced,
    errors: 0,
    latency_ms: 0,
    status: 'success',
    ran_at: new Date().toISOString(),
  })

  conn.destroy(() => {})
  console.log('Sync complete — assign analyst to Redwood Logistics in Admin.')
}

main().catch((err) => {
  console.error(err.message ?? err)
  process.exit(1)
})
