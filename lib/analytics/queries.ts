import { getDb } from './db'

// Datas ficam em UTC no banco; os agrupamentos por dia usam o horário de Brasília (UTC-3).
const LOCAL_DAY = 'DATE(DATE_SUB(created_at, INTERVAL 3 HOUR))'

export function clampDays(value: string | null) {
  const days = Number(value)
  return Number.isFinite(days) ? Math.min(Math.max(Math.round(days), 1), 365) : 30
}

type Row = Record<string, unknown>
const num = (v: unknown) => Number(v ?? 0)

async function select(sql: string, params: unknown[] = []) {
  const db = await getDb()
  const [rows] = await db.query(sql, params)
  return rows as Row[]
}

export async function getSummary(days: number) {
  const since = `created_at >= UTC_TIMESTAMP() - INTERVAL ${days} DAY`

  const [totals, daily, pages, devices, referrers, targets, clickTotals] = await Promise.all([
    select(
      `SELECT COUNT(*) AS pageviews, COUNT(DISTINCT session_id) AS sessions,
              AVG(duration_ms) AS avg_duration, AVG(max_scroll) AS avg_scroll,
              SUM(max_scroll >= 25) AS s25, SUM(max_scroll >= 50) AS s50,
              SUM(max_scroll >= 75) AS s75, SUM(max_scroll >= 95) AS s100
       FROM analytics_pageviews WHERE ${since}`,
    ),
    select(
      `SELECT ${LOCAL_DAY} AS day, COUNT(*) AS pageviews, COUNT(DISTINCT session_id) AS sessions
       FROM analytics_pageviews WHERE ${since} GROUP BY day ORDER BY day`,
    ),
    select(
      `SELECT path, view, COUNT(*) AS views, AVG(duration_ms) AS avg_duration,
              AVG(max_scroll) AS avg_scroll
       FROM analytics_pageviews WHERE ${since}
       GROUP BY path, view ORDER BY views DESC LIMIT 30`,
    ),
    select(
      `SELECT device, COUNT(*) AS views FROM analytics_pageviews WHERE ${since}
       GROUP BY device ORDER BY views DESC`,
    ),
    select(
      `SELECT COALESCE(referrer_host, '(direto)') AS host, COUNT(*) AS views
       FROM analytics_pageviews WHERE ${since}
       GROUP BY host ORDER BY views DESC LIMIT 10`,
    ),
    select(
      `SELECT target, path, view, COUNT(*) AS clicks FROM analytics_clicks
       WHERE ${since} AND target IS NOT NULL
       GROUP BY target, path, view ORDER BY clicks DESC LIMIT 20`,
    ),
    select(`SELECT COUNT(*) AS clicks FROM analytics_clicks WHERE ${since}`),
  ])

  const t = totals[0] ?? {}
  const c = clickTotals[0] ?? {}

  return {
    days,
    totals: {
      pageviews: num(t.pageviews),
      sessions: num(t.sessions),
      avgDurationMs: num(t.avg_duration),
      avgScroll: num(t.avg_scroll),
      clicks: num(c.clicks),
    },
    scrollReach: [
      { depth: '25%', views: num(t.s25) },
      { depth: '50%', views: num(t.s50) },
      { depth: '75%', views: num(t.s75) },
      { depth: '100%', views: num(t.s100) },
    ],
    daily: daily.map((r) => ({
      day: String(r.day),
      pageviews: num(r.pageviews),
      sessions: num(r.sessions),
    })),
    pages: pages.map((r) => ({
      path: String(r.path),
      view: r.view ? String(r.view) : null,
      views: num(r.views),
      avgDurationMs: num(r.avg_duration),
      avgScroll: num(r.avg_scroll),
    })),
    devices: devices.map((r) => ({ device: String(r.device), views: num(r.views) })),
    referrers: referrers.map((r) => ({ host: String(r.host), views: num(r.views) })),
    targets: targets.map((r) => ({
      target: String(r.target),
      path: String(r.path),
      view: r.view ? String(r.view) : null,
      clicks: num(r.clicks),
    })),
  }
}

export async function getHeatmap(opts: { path: string; view: string | null; device: string; days: number }) {
  const rows = await select(
    `SELECT x_center AS x, y FROM analytics_clicks
     WHERE path = ? AND view <=> ? AND device = ?
       AND created_at >= UTC_TIMESTAMP() - INTERVAL ? DAY
     ORDER BY id DESC LIMIT 5000`,
    [opts.path, opts.view, opts.device, opts.days],
  )
  return rows.map((r) => ({ x: num(r.x), y: num(r.y) }))
}

/**
 * Até onde cada visualização chegou, em pixels da página (parte de baixo da
 * tela no ponto mais fundo da rolagem). Base do mapa de calor da rolagem.
 */
export async function getScrollReach(opts: { path: string; view: string | null; device: string; days: number }) {
  const rows = await select(
    `SELECT ROUND(max_scroll / 100 * page_h) AS reach FROM analytics_pageviews
     WHERE path = ? AND view <=> ? AND device = ? AND page_h > 0
       AND created_at >= UTC_TIMESTAMP() - INTERVAL ? DAY
     ORDER BY created_at DESC LIMIT 5000`,
    [opts.path, opts.view, opts.device, opts.days],
  )
  return rows.map((r) => num(r.reach))
}

export type AnalyticsSummary = Awaited<ReturnType<typeof getSummary>>
