'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Coleta leve e anônima de comportamento: cliques (posição e elemento),
 * profundidade de rolagem e tempo visível na página. Não grava IP, cookies,
 * textos digitados nem qualquer dado pessoal.
 */

const ENDPOINT = '/api/track'
const IGNORE_KEY = 'analytics:ignore'
const SESSION_KEY = 'analytics:sid'
const VIEW_ATTR = 'data-analytics-view'
const FLUSH_INTERVAL_MS = 15_000
const MAX_BUFFERED_CLICKS = 20

type Click = { x: number; y: number; t: string | null }

function uuid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

function sessionId() {
  try {
    let sid = sessionStorage.getItem(SESSION_KEY)
    if (!sid) {
      sid = uuid()
      sessionStorage.setItem(SESSION_KEY, sid)
    }
    return sid
  } catch {
    return uuid()
  }
}

function shouldTrack(pathname: string) {
  if (window.self !== window.top) return false // pré-visualização do mapa de calor
  if (pathname.startsWith('/painel')) return false
  if (navigator.webdriver) return false
  try {
    if (localStorage.getItem(IGNORE_KEY) === '1') return false
  } catch {}
  return true
}

function deviceType(width: number) {
  if (width < 768) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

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
  const target = element?.closest(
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

export function AnalyticsTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname || !shouldTrack(pathname)) return

    const sid = sessionId()
    const ref = referrerHost()

    let pv = uuid()
    let view = currentView()
    let clicks: Click[] = []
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
        path: pathname.slice(0, 255),
        view,
        ref,
        device: deviceType(window.innerWidth),
        vw: window.innerWidth,
        vh: window.innerHeight,
        ph: pageHeight(),
        scroll: maxScroll,
        dur: Math.round(elapsed()),
        clicks: clicks.splice(0, 50),
      })
      dirty = false
      sent = true

      if (useBeacon && navigator.sendBeacon) {
        navigator.sendBeacon(ENDPOINT, new Blob([payload], { type: 'application/json' }))
      } else {
        fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {})
      }
    }

    const startNewPageview = () => {
      // A aba inicial pode mudar logo após carregar (link com #portfólio, por
      // exemplo); se nada foi enviado ainda, só troca a aba da visualização atual.
      if (!sent && clicks.length === 0) {
        view = currentView()
        return
      }
      flush(false)
      pv = uuid()
      view = currentView()
      clicks = []
      maxScroll = scrollPercent()
      activeMs = 0
      visibleSince = document.visibilityState === 'visible' ? performance.now() : null
      dirty = true
    }

    const onClick = (event: MouseEvent) => {
      const width = document.documentElement.clientWidth
      clicks.push({
        // x relativo ao centro da página: o layout é centralizado, então o
        // mapa de calor fica alinhado em qualquer largura de tela.
        x: Math.round(event.pageX - width / 2),
        y: Math.max(0, Math.round(event.pageY)),
        t: describeTarget(event.target as Element | null),
      })
      dirty = true
      if (clicks.length >= MAX_BUFFERED_CLICKS) flush(false)
    }

    let scrollFrame = 0
    const onScroll = () => {
      if (scrollFrame) return
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0
        const pct = scrollPercent()
        if (pct > maxScroll) {
          maxScroll = pct
          dirty = true
        }
      })
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        if (visibleSince !== null) activeMs += performance.now() - visibleSince
        visibleSince = null
        dirty = true
        flush(true)
      } else {
        visibleSince = performance.now()
      }
    }

    const onPageHide = () => {
      dirty = true
      flush(true)
    }

    // Na home as abas (sobre, resumo, portfólio...) trocam sem mudar a URL;
    // cada aba conta como uma visualização própria.
    const observer = new MutationObserver(() => {
      if (currentView() !== view) startNewPageview()
    })
    observer.observe(document.body, { attributes: true, attributeFilter: [VIEW_ATTR], subtree: true })

    document.addEventListener('click', onClick, { capture: true, passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onPageHide)
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        dirty = true
        flush(false)
      }
    }, FLUSH_INTERVAL_MS)

    // O primeiro envio espera um instante para a aba inicial se definir.
    const firstFlush = window.setTimeout(() => flush(false), 1_000)

    return () => {
      window.clearTimeout(firstFlush)
      dirty = true
      flush(true)
      observer.disconnect()
      window.clearInterval(interval)
      if (scrollFrame) cancelAnimationFrame(scrollFrame)
      document.removeEventListener('click', onClick, { capture: true })
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onPageHide)
    }
  }, [pathname])

  return null
}
