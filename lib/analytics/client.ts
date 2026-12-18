// Utilitários compartilhados pelos scripts de coleta que rodam no navegador.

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

export function shouldTrack(pathname: string) {
  if (window.self !== window.top) return false // pré-visualizações dentro do painel
  if (pathname.startsWith('/painel')) return false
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
