// Utilitários compartilhados pelos scripts de coleta (t.js e t-rec.js),
// que rodam no navegador de qualquer site cadastrado na central de métricas.

export const IGNORE_KEY = 'analytics:ignore'
const SESSION_KEY = 'analytics:sid'

export type Device = 'mobile' | 'tablet' | 'desktop'

export function uuid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

/** Id aleatório por aba, igual para as métricas e para a gravação da sessão. */
export function sessionId() {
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

/**
 * ?analytics=ignore na URL desliga a coleta neste navegador (para o dono
 * do site não contar as próprias visitas); ?analytics=track liga de novo.
 */
export function applyIgnoreParam() {
  try {
    const value = new URLSearchParams(location.search).get('analytics')
    if (value === 'ignore') localStorage.setItem(IGNORE_KEY, '1')
    if (value === 'track') localStorage.removeItem(IGNORE_KEY)
  } catch {}
}

export function shouldTrack() {
  if (window.self !== window.top) return false // pré-visualizações dentro do painel
  if (location.pathname.startsWith('/painel')) return false
  if (navigator.webdriver) return false
  try {
    if (localStorage.getItem(IGNORE_KEY) === '1') return false
  } catch {}
  return true
}

export function deviceType(width: number): Device {
  if (width < 768) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

/** Origem do servidor de métricas: a mesma de onde o script foi carregado. */
export function scriptOrigin(fileName: string) {
  const current = document.currentScript as HTMLScriptElement | null
  const script =
    current?.src ? current : document.querySelector<HTMLScriptElement>(`script[src*="/${fileName}"]`)
  try {
    return script?.src ? new URL(script.src).origin : location.origin
  } catch {
    return location.origin
  }
}

/**
 * Envia texto ou bytes como "text/plain": é um tipo simples para CORS, então
 * funciona de outros domínios sem requisição de pré-verificação.
 */
export function send(url: string, body: BlobPart, useBeacon: boolean, onStatus?: (status: number) => void) {
  const blob = new Blob([body], { type: 'text/plain' })
  if (useBeacon && navigator.sendBeacon && blob.size < 60_000 && navigator.sendBeacon(url, blob)) return
  fetch(url, { method: 'POST', body: blob, keepalive: useBeacon && blob.size < 60_000, credentials: 'omit' })
    .then((response) => onStatus?.(response.status))
    .catch(() => {})
}
