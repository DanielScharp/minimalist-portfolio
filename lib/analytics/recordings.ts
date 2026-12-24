import { gunzipSync } from 'node:zlib'
import { getDb } from './db'
import { rotuloPagina } from './queries'

/** Quantos dias as gravações ficam guardadas (padrão: 30). */
export const RETENTION_DAYS = Math.max(1, Number(process.env.ANALYTICS_RECORDING_DAYS) || 30)
/** Teto de espaço das gravações no banco, para não lotar o MySQL da hospedagem. */
const MAX_TOTAL_BYTES = 1024 * 1024 * 1024
export const MAX_SESSION_BYTES = 15 * 1024 * 1024
export const MAX_CHUNK_BYTES = 1024 * 1024

type Row = Record<string, unknown>

export type ChunkMeta = {
  sid: string
  site: string
  seq: number
  device: string
  vw: number
  vh: number
  path: string
  dur: number
}

/** Grava um lote de eventos (já compactado com gzip pelo navegador). */
export async function saveChunk(meta: ChunkMeta, data: Buffer) {
  const db = await getDb()

  const [existing] = await db.query('SELECT site, bytes FROM analytics_recordings WHERE session_id = ?', [meta.sid])
  const current = (existing as Row[])[0]
  // Um site não pode acrescentar eventos à gravação de outro.
  if (current && current.site !== meta.site) return false
  const used = Number(current?.bytes ?? 0)
  if (used + data.length > MAX_SESSION_BYTES) return false

  const [result] = await db.execute(
    `INSERT IGNORE INTO analytics_recording_chunks (session_id, seq, data, created_at)
     VALUES (?, ?, ?, UTC_TIMESTAMP())`,
    [meta.sid, meta.seq, data],
  )
  if ((result as { affectedRows: number }).affectedRows === 0) return true // lote repetido

  await db.execute(
    `INSERT INTO analytics_recordings
       (session_id, site, device, viewport_w, viewport_h, entry_path, chunk_count, bytes, duration_ms, started_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
     ON DUPLICATE KEY UPDATE
       chunk_count = chunk_count + 1,
       bytes = bytes + VALUES(bytes),
       duration_ms = GREATEST(duration_ms, VALUES(duration_ms)),
       updated_at = UTC_TIMESTAMP()`,
    [meta.sid, meta.site, meta.device, meta.vw, meta.vh, meta.path, data.length, meta.dur],
  )
  return true
}

let lastPurge = 0

/** Apaga gravações antigas e, se o espaço passar do teto, as mais antigas primeiro. Roda no máximo 1x por hora. */
export async function purgeOldRecordings(force = false) {
  if (!force && Date.now() - lastPurge < 60 * 60 * 1000) return
  lastPurge = Date.now()
  const db = await getDb()

  await db.query(
    `DELETE c FROM analytics_recording_chunks c
     JOIN analytics_recordings r ON r.session_id = c.session_id
     WHERE r.started_at < UTC_TIMESTAMP() - INTERVAL ? DAY`,
    [RETENTION_DAYS],
  )
  await db.query('DELETE FROM analytics_recordings WHERE started_at < UTC_TIMESTAMP() - INTERVAL ? DAY', [RETENTION_DAYS])
  // Lotes órfãos (sessão que não chegou a ser registrada).
  await db.query(
    `DELETE c FROM analytics_recording_chunks c
     LEFT JOIN analytics_recordings r ON r.session_id = c.session_id
     WHERE r.session_id IS NULL AND c.created_at < UTC_TIMESTAMP() - INTERVAL 1 DAY`,
  )

  const [[total]] = (await db.query('SELECT COALESCE(SUM(bytes), 0) AS bytes FROM analytics_recordings')) as unknown as [Row[]]
  let excess = Number(total?.bytes ?? 0) - MAX_TOTAL_BYTES
  if (excess <= 0) return

  const [oldest] = await db.query('SELECT session_id, bytes FROM analytics_recordings ORDER BY started_at LIMIT 500')
  const toDelete: string[] = []
  for (const row of oldest as Row[]) {
    if (excess <= 0) break
    toDelete.push(String(row.session_id))
    excess -= Number(row.bytes)
  }
  if (toDelete.length) await deleteRecordings(toDelete)
}

export async function deleteRecordings(sessionIds: string[]) {
  if (sessionIds.length === 0) return
  const db = await getDb()
  await db.query('DELETE FROM analytics_recording_chunks WHERE session_id IN (?)', [sessionIds])
  await db.query('DELETE FROM analytics_recordings WHERE session_id IN (?)', [sessionIds])
}

/** Páginas da sessão chegam como "caminho\taba"; vira o nome mostrado no painel. */
function nomePagina(site: string, entrada: string) {
  const [path, view] = entrada.split('\t')
  if (!view) return path
  return rotuloPagina(site, path, view) ?? `Home · ${view}`
}

/** Lista as gravações do período, com páginas, cliques e origem vindos das métricas da mesma sessão. */
export async function listRecordings(site: string, days: number) {
  const db = await getDb()
  const [rows] = await db.query(
    `SELECT r.session_id, r.device, r.viewport_w, r.viewport_h, r.entry_path, r.bytes,
            r.duration_ms, r.started_at,
            pv.pages, pv.views, pv.referrer, COALESCE(ck.clicks, 0) AS clicks
     FROM analytics_recordings r
     LEFT JOIN (
       SELECT session_id,
              GROUP_CONCAT(DISTINCT IF(view IS NOT NULL AND path IN ('/', '/orcamento'), CONCAT(path, '\\t', view), path)
                           ORDER BY created_at SEPARATOR '\\n') AS pages,
              COUNT(*) AS views,
              MAX(referrer_host) AS referrer
       FROM analytics_pageviews
       WHERE site = ? AND created_at >= UTC_TIMESTAMP() - INTERVAL ? DAY
       GROUP BY session_id
     ) pv ON pv.session_id = r.session_id
     LEFT JOIN (
       SELECT p.session_id, COUNT(*) AS clicks
       FROM analytics_clicks c JOIN analytics_pageviews p ON p.id = c.pageview_id
       WHERE c.site = ? AND p.site = c.site AND c.created_at >= UTC_TIMESTAMP() - INTERVAL ? DAY
       GROUP BY p.session_id
     ) ck ON ck.session_id = r.session_id
     WHERE r.site = ? AND r.started_at >= UTC_TIMESTAMP() - INTERVAL ? DAY
     ORDER BY r.started_at DESC
     LIMIT 200`,
    [site, days + 1, site, days + 1, site, days],
  )
  return (rows as Row[]).map((r) => ({
    sessionId: String(r.session_id),
    device: String(r.device),
    viewport: `${r.viewport_w}×${r.viewport_h}`,
    entryPath: String(r.entry_path),
    pages: r.pages ? String(r.pages).split('\n').map((entrada) => nomePagina(site, entrada)) : [],
    clicks: Number(r.clicks),
    referrer: r.referrer ? String(r.referrer) : null,
    durationMs: Number(r.duration_ms),
    bytes: Number(r.bytes),
    startedAt: String(r.started_at),
  }))
}

export type RecordingSummary = Awaited<ReturnType<typeof listRecordings>>[number]

/** Site dono da gravação (null se ela não existe). */
export async function getRecordingSite(sessionId: string) {
  const db = await getDb()
  const [rows] = await db.query('SELECT site FROM analytics_recordings WHERE session_id = ?', [sessionId])
  const row = (rows as Row[])[0]
  return row ? String(row.site) : null
}

/** Junta todos os lotes de uma sessão numa lista única de eventos do rrweb. */
export async function getRecordingEvents(sessionId: string) {
  const db = await getDb()
  const [rows] = await db.query(
    'SELECT data FROM analytics_recording_chunks WHERE session_id = ? ORDER BY seq',
    [sessionId],
  )
  const events: { timestamp: number }[] = []
  for (const row of rows as Row[]) {
    try {
      const chunk = JSON.parse(gunzipSync(row.data as Buffer).toString('utf8'))
      if (Array.isArray(chunk)) events.push(...chunk)
    } catch {
      // Lote corrompido: ignora e segue com os demais.
    }
  }
  return events.sort((a, b) => a.timestamp - b.timestamp)
}
