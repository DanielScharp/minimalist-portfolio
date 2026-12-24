import { getDb, isDatabaseConfigured } from './db'
import { portfolioData } from '@/lib/portfolio-data'
import { SITE_URL } from '@/lib/seo'

/**
 * Sites cadastrados na central de métricas. Só esses domínios podem enviar
 * eventos para /api/track e /api/record. A lista vem dos projetos do
 * portfólio (liveUrl), da variável ANALYTICS_SITES, no formato
 * "dominio.com.br=Nome, outro.com=Outro", e dos sites de clientes cadastrados
 * pelo painel (tabela analytics_sites).
 */
export type AnalyticsSite = {
  id: string
  name: string
  host: string
  origin: string
  /** Cadastrado pelo painel (pode ser removido por lá). */
  managed?: boolean
}

export const MAIN_SITE_ID = 'portfolio'

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64)
}

function hostOf(url: string) {
  try {
    return new URL(url.includes('://') ? url : `https://${url}`).host.toLowerCase()
  } catch {
    return null
  }
}

function buildRegistry() {
  const sites = new Map<string, AnalyticsSite>()
  const add = (host: string | null, id: string, name: string) => {
    if (!host || sites.has(host)) return
    const protocol = host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https'
    sites.set(host, { id, name, host, origin: `${protocol}://${host}` })
  }

  const mainHost = hostOf(SITE_URL)
  add(mainHost, MAIN_SITE_ID, 'Portfólio')
  if (mainHost) add(`www.${mainHost}`, MAIN_SITE_ID, 'Portfólio')

  for (const project of portfolioData.projects) {
    const host = hostOf(project.liveUrl)
    if (!host) continue
    const sub = mainHost && host.endsWith(`.${mainHost}`) ? host.slice(0, -mainHost.length - 1) : null
    add(host, slugify(sub || project.title), project.title)
  }

  for (const entry of (process.env.ANALYTICS_SITES || '').split(',')) {
    const [domain, name] = entry.split('=').map((part) => part?.trim())
    const host = domain ? hostOf(domain) : null
    if (host) add(host, slugify(name || host), name || host)
  }
  return sites
}

let fixedRegistry: Map<string, AnalyticsSite> | null = null
function getFixedRegistry() {
  if (!fixedRegistry) fixedRegistry = buildRegistry()
  return fixedRegistry
}

// Os sites do banco ficam em memória por um minuto: a coleta consulta a lista
// a cada evento e não pode custar uma leitura no MySQL por requisição.
const MANAGED_TTL_MS = 60_000
let managed: { sites: AnalyticsSite[]; expiresAt: number } = { sites: [], expiresAt: 0 }

async function getManagedSites() {
  if (!isDatabaseConfigured() || managed.expiresAt > Date.now()) return managed.sites
  try {
    const db = await getDb()
    const [rows] = await db.query('SELECT id, name, host FROM analytics_sites ORDER BY name')
    const sites = (rows as { id: string; name: string; host: string }[]).map((row) => ({
      id: row.id,
      name: row.name,
      host: row.host,
      origin: `https://${row.host}`,
      managed: true,
    }))
    managed = { sites, expiresAt: Date.now() + MANAGED_TTL_MS }
  } catch (error) {
    // Banco fora do ar: segue com a última lista conhecida.
    console.error('[analytics] falha ao ler os sites:', (error as Error).message)
  }
  return managed.sites
}

/** Chamar depois de cadastrar ou remover um site, para valer na hora. */
export function refreshManagedSites() {
  managed.expiresAt = 0
}

const withoutWww = (host: string) => host.replace(/^www\./, '')

async function findSiteByHost(host: string) {
  const fixed = getFixedRegistry().get(host)
  if (fixed) return fixed
  return (await getManagedSites()).find((site) => site.host === withoutWww(host)) ?? null
}

/** Lista de sites, um por id (o portfólio com e sem www conta como um só). */
export async function listSites() {
  const byId = new Map<string, AnalyticsSite>()
  for (const site of [...getFixedRegistry().values(), ...(await getManagedSites())]) {
    if (!byId.has(site.id)) byId.set(site.id, site)
  }
  return [...byId.values()]
}

export async function getSite(id: string) {
  return (await listSites()).find((site) => site.id === id) ?? null
}

const DOMAIN = /^(?=.{4,64}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z0-9-]{2,}$/

/**
 * Prepara o cadastro de um site a partir do que foi digitado (com ou sem
 * https:// e www). O id vem do domínio inteiro, com "_" no lugar dos pontos:
 * domínios diferentes nunca dividem o mesmo id, e recadastrar um domínio
 * recupera o histórico dele.
 */
export function parseDomain(input: string) {
  const host = withoutWww(hostOf(input.trim()) ?? '')
  return DOMAIN.test(host) ? { host, id: host.replaceAll('.', '_') } : null
}

export async function isHostRegistered(host: string) {
  return Boolean((await findSiteByHost(host)) ?? (await findSiteByHost(`www.${host}`)))
}

/**
 * Descobre de qual site veio a requisição pelo cabeçalho Origin (ou Referer).
 * Requisições do próprio servidor (ex.: localhost, pré-visualizações da
 * Hostinger) contam como o portfólio. Retorna null para domínios não cadastrados.
 */
export async function resolveSite(request: Request): Promise<{ site: AnalyticsSite; origin: string } | null> {
  const source = request.headers.get('origin') || request.headers.get('referer')
  if (!source) return null
  let origin: URL
  try {
    origin = new URL(source)
  } catch {
    return null
  }
  const host = origin.host.toLowerCase()
  const known = await findSiteByHost(host)
  if (known) return { site: known, origin: origin.origin }

  const ownHost = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').toLowerCase()
  if (host === ownHost) {
    const main = await getSite(MAIN_SITE_ID)
    if (main) return { site: main, origin: origin.origin }
  }
  return null
}

/** Cabeçalhos CORS para o domínio que enviou o evento. */
export function corsHeaders(origin: string | null) {
  const headers: Record<string, string> = { Vary: 'Origin' }
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
    headers['Access-Control-Allow-Headers'] = 'Content-Type'
    headers['Access-Control-Max-Age'] = '86400'
  }
  return headers
}

/** Lê o parâmetro ?site= das rotas do painel (padrão: o portfólio). */
export function siteParam(params: URLSearchParams) {
  const id = params.get('site') || MAIN_SITE_ID
  return /^[a-z0-9_-]{1,64}$/.test(id) ? id : MAIN_SITE_ID
}
