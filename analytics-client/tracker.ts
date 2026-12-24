/**
 * t.js: coleta leve e anônima para a central de métricas.
 * Registra visualizações, cliques (posição e elemento), profundidade de
 * rolagem, tempo visível e contatos (WhatsApp, telefone, e-mail, formulário), e carrega a gravação de sessão (t-rec.js).
 * Não grava IP, cookies, textos digitados nem dados pessoais.
 *
 * Uso em qualquer site: <script src="https://danielscharp.com.br/t.js" async></script>
 * Opcional: data-record="false" desliga a gravação de sessão nesse site.
 */
import { contactFromClick, contactFromForm, contactFromUrl, type ContactKind } from './contacts'
import { applyIgnoreParam, deviceType, scriptOrigin, send, sessionId, shouldTrack, uuid } from './shared'

declare global {
  interface Window {
    __dsAnalytics?: boolean
  }
}

const VIEW_ATTR = 'data-analytics-view'
const FLUSH_INTERVAL_MS = 15_000
const MAX_BUFFERED_CLICKS = 20

type Click = { x: number; y: number; t: string | null }

function referrerHost() {
  try {
    if (!document.referrer) return null
    const host = new URL(document.referrer).hostname
    return host === location.hostname ? null : host
  } catch {
    return null
  }
}

function currentView() {
  return document.querySelector(`[${VIEW_ATTR}]`)?.getAttribute(VIEW_ATTR) ?? null
}

function pageHeight() {
  return Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0)
}

function scrollPercent() {
  const height = pageHeight()
  if (height <= 0) return 100
  return Math.min(100, Math.round(((window.scrollY + window.innerHeight) / height) * 100))
}

/** Descreve o elemento clicado sem capturar nada digitado pelo visitante. */
function describeTarget(element: Element | null): string | null {
  const target = element?.closest?.(
    '[data-track], a, button, [role="button"], [role="tab"], input, select, textarea, label, summary',
  )
  if (!target) return null

  const tag = target.tagName.toLowerCase()
  const custom = target.getAttribute('data-track')
  if (custom) return custom.slice(0, 160)

  if (tag === 'input' || tag === 'select' || tag === 'textarea') {
    const name = target.getAttribute('name') || target.getAttribute('id') || target.getAttribute('type') || ''
    return `${tag}${name ? `[${name}]` : ''}`.slice(0, 160)
  }

  const label = (target.getAttribute('aria-label') || target.textContent || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60)
  const href = tag === 'a' ? target.getAttribute('href') : null
  return [tag, label && `"${label}"`, href && `→ ${href}`].filter(Boolean).join(' ').slice(0, 160)
}

function start() {
  if (window.__dsAnalytics) return
  window.__dsAnalytics = true

  const origin = scriptOrigin('t.js')
  const endpoint = `${origin}/api/track`
  const script = document.querySelector<HTMLScriptElement>('script[src*="/t.js"]')

  applyIgnoreParam()
  if (!shouldTrack()) return

  const sid = sessionId()
  const ref = referrerHost()

  let path = location.pathname
  let pv = uuid()
  let view = currentView()
  let clicks: Click[] = []
  let contacts: ContactKind[] = []
  let maxScroll = scrollPercent()
  let activeMs = 0
  let visibleSince: number | null = document.visibilityState === 'visible' ? performance.now() : null
  let dirty = true
  let sent = false

  const elapsed = () => activeMs + (visibleSince === null ? 0 : performance.now() - visibleSince)

  const flush = (useBeacon: boolean) => {
    if (!dirty && clicks.length === 0) return
    const payload = JSON.stringify({
      pv,
      sid,
      path: path.slice(0, 255),
      view,
      ref,
      device: deviceType(window.innerWidth),
      vw: window.innerWidth,
      vh: window.innerHeight,
      ph: pageHeight(),
      scroll: maxScroll,
      dur: Math.round(elapsed()),
      clicks: clicks.splice(0, 50),
      contacts: contacts.splice(0),
    })
    dirty = false
    sent = true
    send(endpoint, payload, useBeacon)
  }

  const startNewPageview = () => {
    // A aba inicial pode mudar logo após carregar (link com #portfólio, por
    // exemplo); se nada foi enviado ainda, só troca a aba da visualização atual.
    if (!sent && clicks.length === 0) {
      view = currentView()
      path = location.pathname
      return
    }
    dirty = true
    flush(false)
    path = location.pathname
    pv = uuid()
    view = currentView()
    clicks = []
    maxScroll = scrollPercent()
    activeMs = 0
    visibleSince = document.visibilityState === 'visible' ? performance.now() : null
    dirty = true
    sent = false
    window.setTimeout(() => flush(false), 1_000)
  }

  // Envia na hora: o clique costuma abrir outro aplicativo e a página pode não voltar.
  const registerContact = (kind: ContactKind | null) => {
    if (!kind) return
    if (!contacts.includes(kind)) contacts.push(kind)
    dirty = true
    flush(true)
  }

  document.addEventListener(
    'click',
    (event: MouseEvent) => {
      const width = document.documentElement.clientWidth
      clicks.push({
        // x relativo ao centro da página: layouts centralizados ficam
        // alinhados no mapa de calor em qualquer largura de tela.
        x: Math.round(event.pageX - width / 2),
        y: Math.max(0, Math.round(event.pageY)),
        t: describeTarget(event.target as Element | null),
      })
      dirty = true
      registerContact(contactFromClick(event.target as Element | null))
      if (clicks.length >= MAX_BUFFERED_CLICKS) flush(false)
    },
    { capture: true, passive: true },
  )

  // Só dispara depois que o navegador valida os campos obrigatórios.
  document.addEventListener('submit', (event) => registerContact(contactFromForm(event.target as Element | null)), true)

  // Botões que abrem o WhatsApp por JavaScript (ex.: formulário de reserva).
  const originalOpen = window.open
  window.open = function (this: Window, ...args: Parameters<typeof window.open>) {
    registerContact(contactFromUrl(String(args[0] ?? '')))
    return originalOpen.apply(this, args)
  }

  let scrollFrame = 0
  window.addEventListener(
    'scroll',
    () => {
      if (scrollFrame) return
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0
        const pct = scrollPercent()
        if (pct > maxScroll) {
          maxScroll = pct
          dirty = true
        }
      })
    },
    { passive: true },
  )

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (visibleSince !== null) activeMs += performance.now() - visibleSince
      visibleSince = null
      dirty = true
      flush(true)
    } else {
      visibleSince = performance.now()
    }
  })

  window.addEventListener('pagehide', () => {
    dirty = true
    flush(true)
  })

  // Sites de página única (Next, React Router...) trocam a URL sem recarregar.
  const onRouteChange = () => {
    if (location.pathname !== path) startNewPageview()
  }
  for (const method of ['pushState', 'replaceState'] as const) {
    const original = history[method]
    history[method] = function (this: History, ...args: Parameters<History['pushState']>) {
      const result = original.apply(this, args)
      window.setTimeout(onRouteChange, 0)
      return result
    }
  }
  window.addEventListener('popstate', onRouteChange)

  // Abas que trocam sem mudar a URL (data-analytics-view) contam como
  // visualizações próprias.
  new MutationObserver(() => {
    if (currentView() !== view) startNewPageview()
  }).observe(document.documentElement, { attributes: true, attributeFilter: [VIEW_ATTR], subtree: true })

  window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      dirty = true
      flush(false)
    }
  }, FLUSH_INTERVAL_MS)

  // O primeiro envio espera um instante para a aba inicial se definir.
  window.setTimeout(() => flush(false), 1_000)

  // Gravação de sessão, carregada à parte para não pesar no carregamento.
  if (script?.dataset.record !== 'false' && typeof CompressionStream !== 'undefined') {
    const recorder = document.createElement('script')
    recorder.src = `${origin}/t-rec.js`
    recorder.async = true
    document.head.appendChild(recorder)
  }
}

if (document.body) start()
else document.addEventListener('DOMContentLoaded', start)
