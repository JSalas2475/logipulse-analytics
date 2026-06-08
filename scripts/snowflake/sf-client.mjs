/**
 * Snowflake connection helper for ETL scripts.
 * Credentials from .env.local — never VITE_*.
 */
import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '../..')

function loadEnvLocal() {
  const path = resolve(ROOT, '.env.local')
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) process.env[key] = val
  }
}

loadEnvLocal()

export function envPrefix(prefix) {
  const get = (suffix) => process.env[`${prefix}_${suffix}`]
  return {
    account: get('ACCOUNT'),
    username: get('USER'),
    password: get('PASSWORD'),
    warehouse: get('WAREHOUSE'),
    database: get('DATABASE'),
    schema: get('SCHEMA'),
  }
}

export async function createConnection(cfg) {
  let snowflake
  try {
    snowflake = await import('snowflake-sdk')
  } catch {
    console.error('Install snowflake-sdk: npm install')
    process.exit(1)
  }

  const missing = ['account', 'username', 'password', 'warehouse', 'database', 'schema']
    .filter((k) => !cfg[k])
  if (missing.length) {
    console.error(`Missing Snowflake config: ${missing.join(', ')}`)
    process.exit(1)
  }

  const conn = snowflake.createConnection({
    account: cfg.account,
    username: cfg.username,
    password: cfg.password,
    warehouse: cfg.warehouse,
    database: cfg.database,
    schema: cfg.schema,
  })

  await new Promise((resolve, reject) => {
    conn.connect((err) => (err ? reject(err) : resolve()))
  })

  return conn
}

export function execute(conn, sql, binds = []) {
  return new Promise((resolve, reject) => {
    conn.execute({
      sqlText: sql,
      binds,
      complete(err, _stmt, rows) {
        if (err) reject(err)
        else resolve(rows ?? [])
      },
    })
  })
}
