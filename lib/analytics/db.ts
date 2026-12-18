import { config } from 'dotenv'
import mysql, { type Pool } from 'mysql2/promise'

config()

/**
 * Conexão com o MySQL da hospedagem. As credenciais vêm só de variáveis de
 * ambiente (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME).
 * Na Hostinger o app Node.js acessa o banco em 127.0.0.1:3306.
 */
let pool: Pool | null = null
let schemaReady: Promise<void> | null = null

export function isDatabaseConfigured() {
  return Boolean(process.env.DB_USER && process.env.DB_PASSWORD && process.env.DB_NAME)
}

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      connectionLimit: 5,
      timezone: 'Z',
      dateStrings: true,
    })
  }
  return pool
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS analytics_pageviews (
    id CHAR(36) NOT NULL PRIMARY KEY,
    session_id CHAR(36) NOT NULL,
    path VARCHAR(255) NOT NULL,
    view VARCHAR(64) NULL,
    referrer_host VARCHAR(255) NULL,
    device VARCHAR(8) NOT NULL,
    viewport_w SMALLINT UNSIGNED NOT NULL,
    viewport_h SMALLINT UNSIGNED NOT NULL,
    page_h INT UNSIGNED NOT NULL,
    max_scroll TINYINT UNSIGNED NOT NULL DEFAULT 0,
    duration_ms INT UNSIGNED NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    KEY idx_pv_created (created_at),
    KEY idx_pv_page (path, view, created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS analytics_clicks (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    pageview_id CHAR(36) NOT NULL,
    path VARCHAR(255) NOT NULL,
    view VARCHAR(64) NULL,
    device VARCHAR(8) NOT NULL,
    x_center SMALLINT NOT NULL,
    y INT UNSIGNED NOT NULL,
    target VARCHAR(160) NULL,
    created_at DATETIME NOT NULL,
    KEY idx_click_page (path, view, device, created_at),
    KEY idx_click_pv (pageview_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS analytics_recordings (
    session_id CHAR(36) NOT NULL PRIMARY KEY,
    device VARCHAR(8) NOT NULL,
    viewport_w SMALLINT UNSIGNED NOT NULL,
    viewport_h SMALLINT UNSIGNED NOT NULL,
    entry_path VARCHAR(255) NOT NULL,
    chunk_count INT UNSIGNED NOT NULL DEFAULT 0,
    bytes INT UNSIGNED NOT NULL DEFAULT 0,
    duration_ms INT UNSIGNED NOT NULL DEFAULT 0,
    started_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    KEY idx_rec_started (started_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS analytics_recording_chunks (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    session_id CHAR(36) NOT NULL,
    seq INT UNSIGNED NOT NULL,
    data MEDIUMBLOB NOT NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY uq_chunk (session_id, seq)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
]

/** Retorna o pool, criando as tabelas na primeira chamada. */
export async function getDb() {
  const db = getPool()
  if (!schemaReady) {
    schemaReady = (async () => {
      for (const statement of SCHEMA) await db.query(statement)
    })().catch((error) => {
      schemaReady = null
      throw error
    })
  }
  await schemaReady
  return db
}
