import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

export const SESSION_COOKIE = 'analytics_session'
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000

function adminPassword() {
  return process.env.ANALYTICS_PASSWORD || ''
}

function secret() {
  // Derivado da senha: trocar a senha encerra todas as sessões abertas.
  return createHash('sha256').update(`analytics-session:${adminPassword()}`).digest()
}

function safeEqual(a: string, b: string) {
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb)
}

export function isPasswordConfigured() {
  return adminPassword().length >= 8
}

export function checkPassword(candidate: string) {
  return isPasswordConfigured() && safeEqual(candidate, adminPassword())
}

export function createSessionToken() {
  const expiresAt = Date.now() + SESSION_TTL_MS
  const signature = createHmac('sha256', secret()).update(String(expiresAt)).digest('hex')
  return { token: `${expiresAt}.${signature}`, maxAge: SESSION_TTL_MS / 1000 }
}

export function verifySessionToken(token: string | undefined) {
  if (!token || !isPasswordConfigured()) return false
  const [expiresAt, signature] = token.split('.')
  if (!expiresAt || !signature || Number(expiresAt) < Date.now()) return false
  const expected = createHmac('sha256', secret()).update(expiresAt).digest('hex')
  return safeEqual(signature, expected)
}

export async function isAuthenticated() {
  const store = await cookies()
  return verifySessionToken(store.get(SESSION_COOKIE)?.value)
}
