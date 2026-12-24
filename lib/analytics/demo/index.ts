import type { ContactKind } from '../contacts'
import type { AnalyticsSummary, HeatmapData, Totals } from '../queries'
import type { RecordingSummary } from '../recordings'
import pagesData from './pages.json'
import recordingsData from './recordings.json'

/**
 * Dados fictícios da demonstração (/painel/demo): visitas simuladas ao site de
 * uma padaria que não existe. Todos os números saem das mesmas visitas, então
 * totais, gráficos, contatos e mapas de calor batem entre si. Nada aqui lê o
 * banco nem mostra dados de clientes.
 */
export const DEMO_SITE = { id: 'demo', name: 'Padaria Aurora', host: 'padaria-aurora.exemplo', origin: '' }

type Device = 'desktop' | 'tablet' | 'mobile'
type Spot = { label: string; weight: number; contact?: string; x: number; y: number; w: number; h: number }
type Path = keyof typeof pagesData
const PAGES = pagesData as Record<Path, Record<Device, { height: number; spots: Spot[] }>>
const VIEWPORT_HEIGHT: Record<Device, number> = { desktop: 900, tablet: 1100, mobile: 780 }

type Click = { x: number; y: number; label: string }
type View = { path: Path; device: Device; scroll: number; durationMs: number; clicks: Click[]; contact: ContactKind | null }
type Visit = { at: number; day: string; device: Device; referrer: string | null; views: View[] }

const DAY_MS = 24 * 60 * 60 * 1000
const BRASILIA_OFFSET_MS = 3 * 60 * 60 * 1000
/** O maior período do painel (90 dias) mais o anterior a ele. */
const HISTORY_DAYS = 181

/** Gerador pseudoaleatório (mulberry32): o mesmo dia sempre produz as mesmas visitas. */
function seededRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(random: () => number, options: readonly (readonly [T, number])[]): T {
  let left = random() * options.reduce((sum, [, weight]) => sum + weight, 0)
  for (const [value, weight] of options) {
    left -= weight
    if (left < 0) return value
  }
  return options[options.length - 1][0]
}

function simulateView(random: () => number, path: Path, device: Device, contactRate: number): View {
  const { height, spots } = PAGES[path][device]
  const contactSpots = spots.filter((s) => s.contact)
  const contactSpot =
    random() < contactRate * (path === '/encomendas' ? 3 : 1)
      ? pick(random, contactSpots.map((s) => [s, s.weight] as const))
      : null

  const clicked = contactSpot ? [contactSpot] : []
  const others = spots.filter((s) => !s.contact)
  for (let i = Math.floor(random() * 2.6); i > 0; i--) clicked.push(pick(random, others.map((s) => [s, s.weight] as const)))

  // Quem clicou num elemento viu, no mínimo, aquele trecho da página.
  const firstScreen = Math.min(1, VIEWPORT_HEIGHT[device] / height)
  const seen = Math.max(firstScreen, ...clicked.map((s) => Math.min(1, (s.y + 120) / height)))
  return {
    path,
    device,
    scroll: Math.round(100 * (seen + (1 - seen) * random() ** 1.6)),
    durationMs: Math.round(8_000 + 95_000 * random() ** 2),
    clicks: clicked.map((s) => ({
      x: Math.round(s.x + (random() + random() - 1) * s.w * 0.42),
      y: Math.round(s.y + (random() + random() - 1) * s.h * 0.42),
      label: s.label,
    })),
    contact: (contactSpot?.contact as ContactKind | undefined) ?? null,
  }
}

function simulateVisits(now: number): Visit[] {
  const today = Math.floor((now - BRASILIA_OFFSET_MS) / DAY_MS)
  const visits: Visit[] = []
  for (let daysAgo = HISTORY_DAYS; daysAgo >= 0; daysAgo--) {
    const dayNumber = today - daysAgo
    const random = seededRandom(dayNumber * 7919)
    const day = new Date(dayNumber * DAY_MS)
    const weekend = [0, 6].includes(day.getUTCDay())
    const count = Math.round((24 - daysAgo * 0.07) * (weekend ? 1.35 : 1) * (0.8 + random() * 0.4))
    const contactRate = 0.075 - daysAgo * 0.0002

    for (let i = 0; i < count; i++) {
      const at = dayNumber * DAY_MS + BRASILIA_OFFSET_MS + (6 + (random() + random()) * 8.5) * 60 * 60 * 1000
      const device = pick(random, [['mobile', 68], ['desktop', 27], ['tablet', 5]] as const)
      const referrer = pick(random, [['google.com', 42], ['instagram.com', 27], [null, 24], ['facebook.com', 7]] as const)
      const paths: Path[] = [pick(random, [['/', 80], ['/cardapio', 14], ['/encomendas', 6]] as const)]
      if (paths[0] === '/' && random() < 0.42) paths.push('/cardapio')
      if (paths[0] !== '/encomendas' && random() < 0.16) paths.push('/encomendas')
      const views = paths.map((path) => simulateView(random, path, device, contactRate))
      if (at <= now) visits.push({ at, day: day.toISOString().slice(0, 10), device, referrer, views })
    }
  }
  return visits
}

const average = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / Math.max(values.length, 1)
const viewsOf = (visits: Visit[]) => visits.flatMap((v) => v.views)
const contactsOf = (visits: Visit[]) => visits.filter((v) => v.views.some((view) => view.contact))

/** Conta visitas distintas por chave, da maior para a menor. */
function countBy<T extends string>(visits: Visit[], keysOf: (visit: Visit) => T[]) {
  const counts = new Map<T, number>()
  for (const visit of visits) for (const key of new Set(keysOf(visit))) counts.set(key, (counts.get(key) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])
}

function totalsOf(visits: Visit[]): Totals {
  const views = viewsOf(visits)
  return {
    pageviews: views.length,
    sessions: visits.length,
    contacts: contactsOf(visits).length,
    avgDurationMs: average(views.map((v) => v.durationMs)),
    avgScroll: average(views.map((v) => v.scroll)),
    clicks: views.reduce((sum, v) => sum + v.clicks.length, 0),
  }
}

function visitsBetween(visits: Visit[], now: number, days: number, offset = 0) {
  return visits.filter((v) => v.at >= now - (days + offset) * DAY_MS && v.at < now - offset * DAY_MS)
}

export function getDemoSummary(requestedDays: number, now = Date.now()): AnalyticsSummary {
  const days = Math.min(requestedDays, 90)
  const history = simulateVisits(now)
  const visits = visitsBetween(history, now, days)
  const views = viewsOf(visits)
  const contacts = contactsOf(visits)
  const page = (path: string) => ({ path, view: null, label: null })

  const targets = new Map<string, { target: string; path: Path; clicks: number }>()
  for (const view of views) {
    for (const { label } of view.clicks) {
      const key = `${view.path}|${label}`
      const row = targets.get(key) ?? { target: label, path: view.path, clicks: 0 }
      row.clicks += 1
      targets.set(key, row)
    }
  }

  return {
    days,
    totals: totalsOf(visits),
    previous: totalsOf(visitsBetween(history, now, days, days)),
    scrollReach: [25, 50, 75, 100].map((depth) => ({
      depth: `${depth}%`,
      views: views.filter((v) => v.scroll >= Math.min(depth, 95)).length,
    })),
    contacts: {
      byKind: countBy(contacts, (v) => v.views.flatMap((view) => view.contact ?? [])).map(([kind, n]) => ({ kind, contacts: n })),
      byPage: countBy(contacts, (v) => v.views.filter((view) => view.contact).map((view) => view.path)).map(([path, n]) => ({
        ...page(path),
        contacts: n,
      })),
      byReferrer: countBy(contacts, (v) => [v.referrer ?? '(direto)']).map(([host, n]) => ({ host, contacts: n })),
    },
    daily: [...new Set(visits.map((v) => v.day))].map((day) => {
      const ofDay = visits.filter((v) => v.day === day)
      return { day, pageviews: viewsOf(ofDay).length, sessions: ofDay.length }
    }),
    pages: (Object.keys(PAGES) as Path[])
      .map((path) => {
        const ofPage = views.filter((v) => v.path === path)
        return {
          ...page(path),
          views: ofPage.length,
          avgDurationMs: average(ofPage.map((v) => v.durationMs)),
          avgScroll: average(ofPage.map((v) => v.scroll)),
        }
      })
      .sort((a, b) => b.views - a.views),
    devices: (['mobile', 'desktop', 'tablet'] as const).map((device) => ({
      device,
      views: views.filter((v) => v.device === device).length,
    })),
    referrers: ['google.com', 'instagram.com', null, 'facebook.com'].map((host) => ({
      host: host ?? '(direto)',
      views: viewsOf(visits.filter((v) => v.referrer === host)).length,
    })),
    targets: [...targets.values()]
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 20)
      .map((t) => ({ target: t.target, ...page(t.path), clicks: t.clicks })),
  }
}

export function getDemoHeatmap(path: string, device: string, days: number, now = Date.now()): HeatmapData | null {
  if (!Object.hasOwn(PAGES, path) || !Object.hasOwn(VIEWPORT_HEIGHT, device)) return null
  const pageHeight = PAGES[path as Path][device as Device].height
  const views = viewsOf(visitsBetween(simulateVisits(now), now, days)).filter((v) => v.path === path && v.device === device)
  return {
    points: views.flatMap((v) => v.clicks.map(({ x, y }) => ({ x, y }))),
    reach: views.map((v) => Math.round((v.scroll / 100) * pageHeight)),
    pageHeight,
  }
}

const REFERRERS = ['google.com', 'instagram.com', null]

/** Visitas encenadas no site fictício; as datas acompanham o dia de hoje. */
export function listDemoRecordings(now = Date.now()): RecordingSummary[] {
  return recordingsData.map((r, i) => ({
    sessionId: String(i),
    device: r.device,
    viewport: r.viewport,
    entryPath: r.pages[0],
    pages: r.pages,
    clicks: r.clicks,
    referrer: REFERRERS[i] ?? null,
    durationMs: r.durationMs,
    bytes: JSON.stringify(r.events).length,
    startedAt: new Date(now - (i * 5 + 2) * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' '),
  }))
}

export function getDemoRecordingEvents(id: string): unknown[] | null {
  return recordingsData[Number(id)]?.events ?? null
}
