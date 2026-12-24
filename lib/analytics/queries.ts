import { rotuloOrcamento } from '@/lib/orcamentos'
import { getDb } from './db'
import type { ContactKind } from './contacts'
import { MAIN_SITE_ID } from './sites'

/**
 * Nome legível de uma página para o painel. Os orçamentos (/orcamento) chegam
 * só com o id na aba (view); o nome vem do próprio orçamento, no servidor,
 * para os ids não irem parar no código público do painel.
 */
export function rotuloPagina(site: string, path: string, view: string | null) {
  if (site === MAIN_SITE_ID && path === '/orcamento' && view) return rotuloOrcamento(view) ?? 'Orçamento (id desconhecido)'
  return null
}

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

export type Totals = {
  pageviews: number
  sessions: number
  /** Visitas que geraram ao menos um contato: quem clica três vezes no WhatsApp conta uma vez. */
  contacts: number
  avgDurationMs: number
  avgScroll: number
  clicks: number
}

/** Totais de uma janela de `days` dias que termina `offset` dias atrás. */
async function getTotals(site: string, days: number, offset = 0) {
  const period = `site = ? AND created_at >= UTC_TIMESTAMP() - INTERVAL ${days + offset} DAY
    ${offset > 0 ? `AND created_at < UTC_TIMESTAMP() - INTERVAL ${offset} DAY` : ''}`
  const [views, clicks, contacts] = await Promise.all([
    select(
      `SELECT COUNT(*) AS pageviews, COUNT(DISTINCT session_id) AS sessions,
              AVG(duration_ms) AS avg_duration, AVG(max_scroll) AS avg_scroll,
              SUM(max_scroll >= 25) AS s25, SUM(max_scroll >= 50) AS s50,
              SUM(max_scroll >= 75) AS s75, SUM(max_scroll >= 95) AS s100
       FROM analytics_pageviews WHERE ${period}`,
      [site],
    ),
    select(`SELECT COUNT(*) AS total FROM analytics_clicks WHERE ${period}`, [site]),
    select(`SELECT COUNT(DISTINCT session_id) AS total FROM analytics_contacts WHERE ${period}`, [site]),
  ])
  const t = views[0] ?? {}
  const totals: Totals = {
    pageviews: num(t.pageviews),
    sessions: num(t.sessions),
    contacts: num(contacts[0]?.total),
    avgDurationMs: num(t.avg_duration),
    avgScroll: num(t.avg_scroll),
    clicks: num(clicks[0]?.total),
  }
  const scrollReach = [
    { depth: '25%', views: num(t.s25) },
    { depth: '50%', views: num(t.s50) },
    { depth: '75%', views: num(t.s75) },
    { depth: '100%', views: num(t.s100) },
  ]
  return { totals, scrollReach }
}

/**
 * Totais do período anterior, ou null se a coleta do site ainda não cobria
 * esse período inteiro: comparar com meio período mostraria um crescimento falso.
 */
async function getPreviousTotals(site: string, days: number) {
  const rows = await select(
    `SELECT MIN(created_at) <= UTC_TIMESTAMP() - INTERVAL ${days * 2} DAY AS covered
     FROM analytics_pageviews WHERE site = ?`,
    [site],
  )
  return num(rows[0]?.covered) === 1 ? (await getTotals(site, days, days)).totals : null
}

async function getContacts(site: string, days: number) {
  const period = `c.site = ? AND c.created_at >= UTC_TIMESTAMP() - INTERVAL ${days} DAY`
  const [kinds, pages, referrers] = await Promise.all([
    select(
      `SELECT c.kind, COUNT(DISTINCT c.session_id) AS contacts FROM analytics_contacts c
       WHERE ${period} GROUP BY c.kind ORDER BY contacts DESC`,
      [site],
    ),
    select(
      `SELECT c.path, c.view, COUNT(DISTINCT c.session_id) AS contacts FROM analytics_contacts c
       WHERE ${period} GROUP BY c.path, c.view ORDER BY contacts DESC LIMIT 5`,
      [site],
    ),
    // A origem fica na primeira página da visita; o contato pode vir de outra.
    select(
      `SELECT COALESCE(s.host, '(direto)') AS host, COUNT(*) AS contacts
       FROM (
         SELECT c.session_id, MAX(p.referrer_host) AS host
         FROM analytics_contacts c
         LEFT JOIN analytics_pageviews p ON p.session_id = c.session_id AND p.site = c.site
         WHERE ${period} GROUP BY c.session_id
       ) s GROUP BY 1 ORDER BY contacts DESC LIMIT 5`,
      [site],
    ),
  ])
  return {
    byKind: kinds.map((r) => ({ kind: String(r.kind) as ContactKind, contacts: num(r.contacts) })),
    byPage: pages.map((r) => {
      const view = r.view ? String(r.view) : null
      return { path: String(r.path), view, label: rotuloPagina(site, String(r.path), view), contacts: num(r.contacts) }
    }),
    byReferrer: referrers.map((r) => ({ host: String(r.host), contacts: num(r.contacts) })),
  }
}

export async function getSummary(site: string, days: number) {
  // days é um inteiro já validado (clampDays); o site vai como parâmetro.
  const since = `site = ? AND created_at >= UTC_TIMESTAMP() - INTERVAL ${days} DAY`
  const params = [site]

  const [current, previous, contacts, daily, pages, devices, referrers, targets] = await Promise.all([
    getTotals(site, days),
    getPreviousTotals(site, days),
    getContacts(site, days),
    select(
      `SELECT ${LOCAL_DAY} AS day, COUNT(*) AS pageviews, COUNT(DISTINCT session_id) AS sessions
       FROM analytics_pageviews WHERE ${since} GROUP BY day ORDER BY day`,
      params,
    ),
    select(
      `SELECT path, view, COUNT(*) AS views, AVG(duration_ms) AS avg_duration,
              AVG(max_scroll) AS avg_scroll
       FROM analytics_pageviews WHERE ${since}
       GROUP BY path, view ORDER BY views DESC LIMIT 30`,
      params,
    ),
    select(
      `SELECT device, COUNT(*) AS views FROM analytics_pageviews WHERE ${since}
       GROUP BY device ORDER BY views DESC`,
      params,
    ),
    select(
      `SELECT COALESCE(referrer_host, '(direto)') AS host, COUNT(*) AS views
       FROM analytics_pageviews WHERE ${since}
       GROUP BY host ORDER BY views DESC LIMIT 10`,
      params,
    ),
    select(
      `SELECT target, path, view, COUNT(*) AS clicks FROM analytics_clicks
       WHERE ${since} AND target IS NOT NULL
       GROUP BY target, path, view ORDER BY clicks DESC LIMIT 20`,
      params,
    ),
  ])

  return {
    days,
    totals: current.totals,
    previous,
    scrollReach: current.scrollReach,
    contacts,
    daily: daily.map((r) => ({
      day: String(r.day),
      pageviews: num(r.pageviews),
      sessions: num(r.sessions),
    })),
    pages: pages.map((r) => ({
      path: String(r.path),
      view: r.view ? String(r.view) : null,
      label: rotuloPagina(site, String(r.path), r.view ? String(r.view) : null),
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
      label: rotuloPagina(site, String(r.path), r.view ? String(r.view) : null),
      clicks: num(r.clicks),
    })),
  }
}

type PageFilter = { site: string; path: string; view: string | null; device: string; days: number }

export async function getHeatmap(opts: PageFilter) {
  const rows = await select(
    `SELECT x_center AS x, y FROM analytics_clicks
     WHERE site = ? AND path = ? AND view <=> ? AND device = ?
       AND created_at >= UTC_TIMESTAMP() - INTERVAL ? DAY
     ORDER BY id DESC LIMIT 5000`,
    [opts.site, opts.path, opts.view, opts.device, opts.days],
  )
  return rows.map((r) => ({ x: num(r.x), y: num(r.y) }))
}

/**
 * Até onde cada visualização chegou, em pixels da página (parte de baixo da
 * tela no ponto mais fundo da rolagem). Base do mapa de calor da rolagem.
 */
export async function getScrollReach(opts: PageFilter) {
  const rows = await select(
    `SELECT ROUND(max_scroll / 100 * page_h) AS reach, page_h FROM analytics_pageviews
     WHERE site = ? AND path = ? AND view <=> ? AND device = ? AND page_h > 0
       AND created_at >= UTC_TIMESTAMP() - INTERVAL ? DAY
     ORDER BY created_at DESC LIMIT 5000`,
    [opts.site, opts.path, opts.view, opts.device, opts.days],
  )
  const heights = rows.map((r) => num(r.page_h)).sort((a, b) => a - b)
  return {
    reach: rows.map((r) => num(r.reach)),
    // Altura típica (mediana) da página: usada quando o painel não consegue
    // medir a página de outro domínio dentro do iframe.
    pageHeight: heights.length ? heights[Math.floor(heights.length / 2)] : 0,
  }
}

/** Volume recente de cada site, para o seletor do painel. */
export async function getSiteVolumes(days: number) {
  const rows = await select(
    `SELECT site, COUNT(*) AS views FROM analytics_pageviews
     WHERE created_at >= UTC_TIMESTAMP() - INTERVAL ? DAY GROUP BY site`,
    [days],
  )
  return new Map(rows.map((r) => [String(r.site), num(r.views)]))
}

export type AnalyticsSummary = Awaited<ReturnType<typeof getSummary>>
export type HeatmapData = { points: { x: number; y: number }[]; reach: number[]; pageHeight: number }
