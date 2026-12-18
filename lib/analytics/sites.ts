import { portfolioData } from '@/lib/portfolio-data'
import { SITE_URL } from '@/lib/seo'

/**
 * Sites cadastrados na central de métricas. Só esses domínios podem enviar
 * eventos para /api/track e /api/record. A lista vem dos projetos do
 * portfólio (liveUrl) e, para sites de clientes ou fora do portfólio, da
 * variável ANALYTICS_SITES no formato "dominio.com.br=Nome, outro.com=Outro".
 */
export type AnalyticsSite = { id: string; name: string; host: string; origin: string }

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

let registry: Map<string, AnalyticsSite> | null = null
function getRegistry() {
  if (!registry) registry = buildRegistry()
  return registry
}

/** Lista de sites, um por id (o portfólio com e sem www conta como um só). */
export function listSites() {
  const byId = new Map<string, AnalyticsSite>()
  for (const site of getRegistry().values()) if (!byId.has(site.id)) byId.set(site.id, site)
  return [...byId.values()]
}

export function getSite(id: string) {
  return listSites().find((site) => site.id === id) ?? null
}

/**
 * Descobre de qual site veio a requisição pelo cabeçalho Origin (ou Referer).
 * Requisições do próprio servidor (ex.: localhost, pré-visualizações da
 * Hostinger) contam como o portfólio. Retorna null para domínios não cadastrados.
 */
export function resolveSite(request: Request): { site: AnalyticsSite; origin: string } | null {
  const source = request.headers.get('origin') || request.headers.get('referer')
  if (!source) return null
  let origin: URL
  try {
    origin = new URL(source)
  } catch {
    return null
  }
  const host = origin.host.toLowerCase()
  const known = getRegistry().get(host)
  if (known) return { site: known, origin: origin.origin }

  const ownHost = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').toLowerCase()
  if (host === ownHost) {
    const main = getSite(MAIN_SITE_ID)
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
  return /^[a-z0-9-]{1,64}$/.test(id) ? id : MAIN_SITE_ID
}
