'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { LogOut, RefreshCw } from 'lucide-react'
import type { Access } from '@/lib/analytics/auth'
import type { AnalyticsSummary } from '@/lib/analytics/queries'
import { ClientsManager } from './clients'
import { ContactsPanel } from './contacts'
import { Delta } from './delta'
import { formatDuration, formatNumber, pageLabel } from './format'
import { ClickHeatmap } from './heatmap'
import { SessionRecordings } from './recordings'

const PERIODS = [
  { days: 1, label: '24h' },
  { days: 7, label: '7 dias' },
  { days: 30, label: '30 dias' },
  { days: 90, label: '90 dias' },
]

const IGNORE_KEY = 'analytics:ignore'
const DEVICE_LABELS: Record<string, string> = { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Celular' }
const SITE_KEY = 'analytics:site'
export const MAIN_SITE = 'portfolio'
export const DEMO_SITE = 'demo'

export type SiteOption = { id: string; name: string; host: string; origin: string; views?: number; managed?: boolean }

export const installSnippet = () => `<script src="${window.location.origin}/t.js" async></script>`

/** Quem vê o painel: com login (administrador ou cliente) ou a demonstração pública. */
type Viewer = Access | { role: 'demo'; site: string }

export function AnalyticsDashboard({ access }: { access: Viewer }) {
  const isAdmin = access.role === 'admin'
  const isDemo = access.role === 'demo'
  const api = isDemo ? '/api/demo' : '/api/analytics'
  const router = useRouter()
  const [days, setDays] = useState(30)
  const [sites, setSites] = useState<SiteOption[]>([])
  const [site, setSite] = useState(isAdmin ? MAIN_SITE : access.site)
  const [tab, setTab] = useState<'metrics' | 'clients'>('metrics')
  const [data, setData] = useState<AnalyticsSummary | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [ignoreSelf, setIgnoreSelf] = useState(true)

  // As visitas do próprio dono, neste navegador, não entram nas métricas.
  useEffect(() => {
    if (!isAdmin) return
    const stored = localStorage.getItem(IGNORE_KEY)
    if (stored === null) localStorage.setItem(IGNORE_KEY, '1')
    setIgnoreSelf(stored !== '0')
  }, [isAdmin])

  const loadSites = useCallback(async () => {
    try {
      const response = await fetch(`${api}/sites`, { cache: 'no-store' })
      if (!response.ok) return
      const list: SiteOption[] = (await response.json()).sites ?? []
      setSites(list)
      // O site salvo pode ter sido removido da central.
      if (isAdmin) setSite((id) => (list.some((s) => s.id === id) ? id : MAIN_SITE))
    } catch {}
  }, [api, isAdmin])

  // Lista de sites da central e o último site escolhido (o cliente só tem o dele).
  useEffect(() => {
    const saved = isAdmin && localStorage.getItem(SITE_KEY)
    if (saved) setSite(saved)
    loadSites()
  }, [isAdmin, loadSites])

  const chooseSite = (id: string) => {
    setSite(id)
    localStorage.setItem(SITE_KEY, id)
  }

  const current = sites.find((s) => s.id === site)
  // O portfólio é a mesma origem do painel; os demais abrem pelo próprio domínio.
  const siteOrigin = site === MAIN_SITE ? '' : current?.origin ?? ''

  const toggleIgnoreSelf = () => {
    const next = !ignoreSelf
    localStorage.setItem(IGNORE_KEY, next ? '1' : '0')
    setIgnoreSelf(next)
  }

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${api}/summary?site=${site}&days=${days}`, { cache: 'no-store' })
      const json = await response.json()
      if (response.status === 401) return router.refresh()
      if (!response.ok) throw new Error(json.message || 'Erro ao carregar as métricas.')
      setData(json)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [api, days, site, router])

  useEffect(() => {
    load()
  }, [load])

  async function logout() {
    await fetch('/api/analytics/login', { method: 'DELETE' })
    router.refresh()
  }

  const totalViews = data?.totals.pageviews ?? 0

  return (
    <div className="mx-auto max-w-7xl space-y-4 md:space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 pr-16">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-foreground">
            {!isAdmin && current ? `Métricas de ${current.name}` : 'Painel de métricas'}
          </h1>
          <p className="text-sm text-muted-foreground">
            Contatos, cliques, rolagem e tempo na página, sem dados pessoais e sem bots.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <div className="flex rounded-lg border border-border bg-card p-1" role="group" aria-label="Seção">
              {([['metrics', 'Métricas'], ['clients', 'Clientes']] as const).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  aria-pressed={tab === key}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    tab === key ? 'bg-accent/15 text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {tab === 'metrics' && (
            <>
              {isAdmin && (
                <select
                  value={site}
                  onChange={(e) => chooseSite(e.target.value)}
                  aria-label="Site"
                  className="h-9 max-w-[14rem] cursor-pointer rounded-lg border border-border bg-card px-2 text-sm text-foreground"
                >
                  {sites.length === 0 && <option value={site}>Portfólio</option>}
                  {sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                      {s.views ? ` (${formatNumber(s.views)})` : ''}
                    </option>
                  ))}
                </select>
              )}
              <div className="flex rounded-lg border border-border bg-card p-1" role="group" aria-label="Período">
                {PERIODS.map((p) => (
                  <button
                    key={p.days}
                    onClick={() => setDays(p.days)}
                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      days === p.days ? 'bg-accent/15 text-foreground' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <IconButton label="Atualizar" onClick={load}>
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </IconButton>
            </>
          )}
          {!isDemo && (
            <IconButton label="Sair" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </IconButton>
          )}
        </div>
      </header>

      {isDemo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 text-sm text-foreground">
          <p>
            <strong className="font-semibold">Demonstração com dados fictícios.</strong> A Padaria Aurora não existe; no seu
            painel aparecem os números reais do seu site.
          </p>
          <a
            href="/?section=contato"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            Quero no meu site
          </a>
        </div>
      )}

      {tab === 'clients' && <ClientsManager sites={sites} onSitesChange={loadSites} />}

      {tab === 'metrics' && error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-foreground">{error}</div>
      )}

      {tab === 'metrics' && data && (
        <>
          <ContactsPanel data={data} />

          <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <StatTile label="Visualizações" value={formatNumber(data.totals.pageviews)}>
              <Delta current={data.totals.pageviews} previous={data.previous?.pageviews} />
            </StatTile>
            <StatTile label="Sessões" value={formatNumber(data.totals.sessions)}>
              <Delta current={data.totals.sessions} previous={data.previous?.sessions} />
            </StatTile>
            <StatTile label="Tempo médio" value={formatDuration(data.totals.avgDurationMs)}>
              <Delta current={data.totals.avgDurationMs} previous={data.previous?.avgDurationMs} format={formatDuration} />
            </StatTile>
            <StatTile label="Rolagem média" value={formatPercent(data.totals.avgScroll)}>
              <Delta current={data.totals.avgScroll} previous={data.previous?.avgScroll} unit="points" format={formatPercent} />
            </StatTile>
            <StatTile label="Cliques" value={formatNumber(data.totals.clicks)}>
              <Delta current={data.totals.clicks} previous={data.previous?.clicks} />
            </StatTile>
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <Panel title="Visualizações por dia" className="lg:col-span-2">
              {data.daily.length === 0 ? (
                <Empty />
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={data.daily} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                    <CartesianGrid vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="day"
                      tickFormatter={(d: string) => d.slice(8, 10) + '/' + d.slice(5, 7)}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={12}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--secondary)' }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null
                        const row = payload[0].payload as AnalyticsSummary['daily'][number]
                        return (
                          <ChartTooltip
                            title={row.day.split('-').reverse().join('/')}
                            lines={[`${row.pageviews} visualizações`, `${row.sessions} sessões`]}
                          />
                        )
                      }}
                    />
                    <Bar dataKey="pageviews" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Panel>

            <Panel title="Até onde os visitantes rolam">
              {totalViews === 0 ? (
                <Empty />
              ) : (
                <ul className="space-y-3 pt-1">
                  {data.scrollReach.map((s) => {
                    const pct = Math.round((s.views / totalViews) * 100)
                    return (
                      <li key={s.depth}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="text-muted-foreground">Chegaram a {s.depth} da página</span>
                          <span className="font-medium text-foreground">{pct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary" title={`${s.views} de ${totalViews} visualizações`}>
                          <div className="h-2 rounded-full bg-accent" style={{ width: `${pct}%` }} />
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Panel>
          </section>

          <ClickHeatmap pages={data.pages} days={days} site={site} origin={siteOrigin} api={api} />

          <SessionRecordings days={days} site={site} canDelete={isAdmin} api={api} />

          <section className="grid gap-4 lg:grid-cols-2">
            <Panel title="Páginas e abas">
              <Table
                head={['Página', 'Visualizações', 'Tempo médio', 'Rolagem']}
                rows={data.pages.map((p) => [
                  pageLabel(p.path, p.view, p.label),
                  formatNumber(p.views),
                  formatDuration(p.avgDurationMs),
                  `${Math.round(p.avgScroll)}%`,
                ])}
              />
            </Panel>
            <Panel title="Elementos mais clicados">
              <Table
                head={['Elemento', 'Onde', 'Cliques']}
                rows={data.targets.map((t) => [t.target, pageLabel(t.path, t.view, t.label), formatNumber(t.clicks)])}
              />
            </Panel>
            <Panel title="Dispositivos">
              <Table
                head={['Dispositivo', 'Visualizações', '%']}
                rows={data.devices.map((d) => [
                  DEVICE_LABELS[d.device] ?? d.device,
                  formatNumber(d.views),
                  `${Math.round((d.views / Math.max(totalViews, 1)) * 100)}%`,
                ])}
              />
            </Panel>
            <Panel title="De onde vêm">
              <Table
                head={['Origem', 'Visualizações']}
                rows={data.referrers.map((r) => [r.host, formatNumber(r.views)])}
              />
            </Panel>
          </section>
        </>
      )}

      {tab === 'metrics' && isAdmin && current && <InstallPanel site={current} />}

      {isAdmin ? (
        <footer className="flex flex-wrap items-center gap-2 pb-6 text-xs text-muted-foreground">
          <input id="ignore-self" type="checkbox" checked={ignoreSelf} onChange={toggleIgnoreSelf} className="accent-[var(--accent)]" />
          <label htmlFor="ignore-self" className="cursor-pointer">
            Não contar minhas visitas neste navegador
          </label>
        </footer>
      ) : (
        current?.origin && (
          <footer className="pb-6 text-xs text-muted-foreground">
            Para não contar as suas próprias visitas, abra uma vez neste navegador:{' '}
            <a href={`${current.origin}/?analytics=ignore`} target="_blank" rel="noreferrer" className="text-accent underline">
              {current.host}/?analytics=ignore
            </a>
          </footer>
        )
      )}
    </div>
  )
}

function InstallPanel({ site }: { site: SiteOption }) {
  const [copied, setCopied] = useState(false)
  const snippet = installSnippet()
  const ignoreUrl = site.origin ? `${site.origin}/?analytics=ignore` : null

  return (
    <Panel title={`Instalar em ${site.name}`}>
      <p className="mb-2 text-xs text-muted-foreground">
        Cole esta linha no <code className="font-mono">&lt;head&gt;</code> de {site.host || 'o site'}. Funciona em qualquer tecnologia
        (Next, React/Vite, HTML puro, WordPress). Para não gravar a sessão, acrescente{' '}
        <code className="font-mono">data-record=&quot;false&quot;</code>.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <code className="flex-1 overflow-x-auto font-mono whitespace-nowrap rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground">
          {snippet}
        </code>
        <button
          onClick={() => {
            navigator.clipboard.writeText(snippet).then(() => {
              setCopied(true)
              window.setTimeout(() => setCopied(false), 2000)
            })
          }}
          className="h-9 cursor-pointer rounded-lg border border-border px-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </div>
      {ignoreUrl && site.id !== MAIN_SITE && (
        <p className="mt-3 text-xs text-muted-foreground">
          Para não contar as suas visitas nesse site, abra uma vez neste navegador:{' '}
          <a href={ignoreUrl} target="_blank" rel="noreferrer" className="text-accent underline">
            {ignoreUrl}
          </a>
        </p>
      )}
    </Panel>
  )
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
    >
      {children}
    </button>
  )
}

const formatPercent = (value: number) => `${Math.round(value)}%`

function StatTile({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-foreground tabular-nums">{value}</p>
      {children}
    </div>
  )
}

export function Panel({ title, className = '', actions, children }: {
  title: string
  className?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className={`min-w-0 rounded-xl border border-border bg-card p-4 md:p-5 ${className}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  )
}

function ChartTooltip({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-medium text-foreground">{title}</p>
      {lines.map((line) => (
        <p key={line} className="text-muted-foreground">{line}</p>
      ))}
    </div>
  )
}

function Empty() {
  return <p className="py-8 text-center text-sm text-muted-foreground">Ainda sem dados neste período.</p>
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  if (rows.length === 0) return <Empty />
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            {head.map((h, i) => (
              <th key={h} className={`py-2 font-medium ${i > 0 ? 'text-right' : ''}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-b border-border/50 last:border-0">
              {row.map((cell, i) => (
                <td
                  key={i}
                  className={`py-2 ${i > 0 ? 'text-right tabular-nums text-muted-foreground' : 'max-w-[18rem] truncate text-foreground'}`}
                  title={String(cell)}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
