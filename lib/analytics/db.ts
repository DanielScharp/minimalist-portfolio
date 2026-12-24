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
  // Sites de clientes cadastrados pelo painel (os demais vêm do portfólio e de ANALYTICS_SITES).
  `CREATE TABLE IF NOT EXISTS analytics_sites (
    id VARCHAR(64) NOT NULL PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    host VARCHAR(64) NOT NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY uq_site_host (host)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  // Acessos de clientes: cada um enxerga um único site, só para leitura.
  `CREATE TABLE IF NOT EXISTS analytics_clients (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    site VARCHAR(64) NOT NULL,
    email VARCHAR(160) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    session_version INT UNSIGNED NOT NULL DEFAULT 1,
    active TINYINT(1) NOT NULL DEFAULT 1,
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY uq_client_email (email),
    KEY idx_client_site (site)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  // Contatos gerados pelo site: só o canal, sem número, endereço ou mensagem.
  `CREATE TABLE IF NOT EXISTS analytics_contacts (
    pageview_id CHAR(36) NOT NULL,
    kind VARCHAR(16) NOT NULL,
    site VARCHAR(64) NOT NULL,
    session_id CHAR(36) NOT NULL,
    path VARCHAR(255) NOT NULL,
    view VARCHAR(64) NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (pageview_id, kind),
    KEY idx_contact_site (site, created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
]

/**
 * Migrações incrementais: cada uma roda só se a coluna ainda não existir.
 * A coluna site separa os dados de cada site da central de métricas; os
 * dados anteriores a ela ficam com o portfólio.
 */
const COLUMN_MIGRATIONS = [
  {
    table: 'analytics_pageviews',
    column: 'site',
    ddl: `ALTER TABLE analytics_pageviews
            ADD COLUMN site VARCHAR(64) NOT NULL DEFAULT 'portfolio' AFTER id,
            ADD KEY idx_pv_site (site, created_at),
            ADD KEY idx_pv_site_page (site, path, view, device, created_at)`,
  },
  {
    table: 'analytics_clicks',
    column: 'site',
    ddl: `ALTER TABLE analytics_clicks
            ADD COLUMN site VARCHAR(64) NOT NULL DEFAULT 'portfolio' AFTER pageview_id,
            ADD KEY idx_click_site (site, path, view, device, created_at)`,
  },
  {
    table: 'analytics_recordings',
    column: 'site',
    ddl: `ALTER TABLE analytics_recordings
            ADD COLUMN site VARCHAR(64) NOT NULL DEFAULT 'portfolio' AFTER session_id,
            ADD KEY idx_rec_site (site, started_at)`,
  },
]

/**
 * Recupera contatos de antes da tabela existir, a partir dos cliques já
 * gravados em links de WhatsApp, telefone e e-mail (formulários não deixavam
 * registro). Roda só enquanto a tabela está vazia, e repetir não duplica.
 */
async function backfillContacts(db: Pool) {
  const [rows] = await db.query('SELECT 1 FROM analytics_contacts LIMIT 1')
  if ((rows as unknown[]).length > 0) return
  await db.query(
    `INSERT IGNORE INTO analytics_contacts (pageview_id, kind, site, session_id, path, view, created_at)
     SELECT c.pageview_id,
            CASE WHEN c.target LIKE '%→ tel:_%' THEN 'phone'
                 WHEN c.target LIKE '%→ mailto:_%' THEN 'email'
                 ELSE 'whatsapp' END,
            c.site, p.session_id, c.path, c.view, c.created_at
     FROM analytics_clicks c JOIN analytics_pageviews p ON p.id = c.pageview_id
     WHERE c.target LIKE '%→ tel:_%'
        OR (c.target LIKE '%→ mailto:_%' AND c.target NOT LIKE '%→ mailto:?%')
        OR c.target REGEXP 'wa[.]me/([+]?[0-9]|message/)|whatsapp[.]com/send/?[?].*phone=[+]?[0-9]'
     ORDER BY c.id`,
  )
}

async function migrate(db: Pool) {
  for (const statement of SCHEMA) await db.query(statement)
  for (const { table, column, ddl } of COLUMN_MIGRATIONS) {
    const [rows] = await db.query(
      `SELECT COUNT(*) AS total FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
      [table, column],
    )
    if (Number((rows as { total: number }[])[0]?.total) === 0) await db.query(ddl)
  }
  await addSessionIndex(db)
  await backfillContacts(db)
}

/** Usado para achar a origem da visita que gerou cada contato. */
async function addSessionIndex(db: Pool) {
  const [rows] = await db.query("SHOW INDEX FROM analytics_pageviews WHERE Key_name = 'idx_pv_session'")
  if ((rows as unknown[]).length === 0) await db.query('ALTER TABLE analytics_pageviews ADD KEY idx_pv_session (session_id)')
}

/** Retorna o pool, criando e atualizando as tabelas na primeira chamada. */
export async function getDb() {
  const db = getPool()
  if (!schemaReady) {
    schemaReady = migrate(db).catch((error) => {
      schemaReady = null
      throw error
    })
  }
  await schemaReady
  return db
}
