#!/usr/bin/env node
/**
 * Stage 1: Snowflake Redwood (read-only) → personal Snowflake LOGIPULSE_CAPSTONE
 */
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { envPrefix, createConnection, execute } from './sf-client.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const mapping = JSON.parse(readFileSync(resolve(__dirname, 'mapping.json'), 'utf8'))
const targetSchema = mapping.schema

const DDL = {
  CARRIERS: `CREATE TABLE IF NOT EXISTS ${targetSchema}.CARRIERS (
    NAME VARCHAR, SCAC VARCHAR, ON_TIME_PCT NUMBER(5,2), COST_INDEX NUMBER(6,2),
    RATING NUMBER(3,1), ACTIVE BOOLEAN)`,
  SHIPMENTS: `CREATE TABLE IF NOT EXISTS ${targetSchema}.SHIPMENTS (
    REFERENCE VARCHAR, ORIGIN_CITY VARCHAR, DEST_CITY VARCHAR, STATUS VARCHAR,
    SCHEDULED_AT TIMESTAMP_NTZ, DELIVERED_AT TIMESTAMP_NTZ, COST_PER_MILE NUMBER(8,2),
    DWELL_HOURS NUMBER(6,2), ON_TIME BOOLEAN, CARRIER_SCAC VARCHAR)`,
  FREIGHT_INVOICES: `CREATE TABLE IF NOT EXISTS ${targetSchema}.FREIGHT_INVOICES (
    INVOICE_NUMBER VARCHAR, BILLED_AMOUNT NUMBER(12,2), AUDITED_AMOUNT NUMBER(12,2),
    DISCREPANCY_FLAG BOOLEAN, PERIOD_START DATE, PERIOD_END DATE, CARRIER_SCAC VARCHAR)`,
  ROUTE_ALERTS: `CREATE TABLE IF NOT EXISTS ${targetSchema}.ROUTE_ALERTS (
    ALERT_TYPE VARCHAR, SEVERITY VARCHAR, REGION VARCHAR, TITLE VARCHAR,
    MESSAGE VARCHAR, ACTIVE BOOLEAN)`,
  EDI_INGEST_LOGS: `CREATE TABLE IF NOT EXISTS ${targetSchema}.EDI_INGEST_LOGS (
    SOURCE VARCHAR, RECORDS_IN INTEGER, RECORDS_OK INTEGER, ERRORS INTEGER,
    LATENCY_MS INTEGER, STATUS VARCHAR, RAN_AT TIMESTAMP_NTZ)`,
}

async function main() {
  const redwood = envPrefix('SNOWFLAKE_REDWOOD')
  const personal = envPrefix('SNOWFLAKE_PERSONAL')
  const personalConn = await createConnection(personal)

  console.log(`Creating schema ${targetSchema} if needed…`)
  await execute(personalConn, `CREATE SCHEMA IF NOT EXISTS ${targetSchema}`)

  for (const [table, ddl] of Object.entries(DDL)) {
    await execute(personalConn, ddl)
    console.log(`  ✓ ${table}`)
  }

  const redwoodConn = await createConnection(redwood)

  for (const entity of Object.values(mapping.entities)) {
    const { sourceTable, targetTable } = entity
    const cols = Object.values(entity.columns).join(', ')
    const selectSql = `SELECT ${cols} FROM ${redwood.database}.${redwood.schema}.${sourceTable}`

    console.log(`ETL ${sourceTable} → ${targetSchema}.${targetTable}…`)
    const rows = await execute(redwoodConn, selectSql)
    await execute(personalConn, `TRUNCATE TABLE IF EXISTS ${targetSchema}.${targetTable}`)

    if (!rows.length) {
      console.log(`  (no rows — check view name ${sourceTable} in mapping.json)`)
      continue
    }

    const colList = Object.values(entity.columns)
    const placeholders = colList.map(() => '?').join(', ')
    const insertSql = `INSERT INTO ${targetSchema}.${targetTable} (${colList.join(', ')}) VALUES (${placeholders})`

    for (const row of rows) {
      const binds = colList.map((c) => row[c] ?? row[c.toLowerCase()] ?? null)
      await execute(personalConn, insertSql, binds)
    }
    console.log(`  ✓ ${rows.length} rows`)
  }

  personalConn.destroy(() => {})
  redwoodConn.destroy(() => {})
  console.log('ETL complete — verify in Snowsight.')
}

main().catch((err) => {
  console.error(err.message ?? err)
  process.exit(1)
})
