import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { getClientSession } from './clients'
import { siteParam } from './sites'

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

/** Quem está no painel: Daniel (todos os sites) ou um cliente (só o site dele, para leitura). */
export type Access = { role: 'admin' } | { role: 'client'; email: string; site: string }

function sign(payload: string) {
  return createHmac('sha256', secret()).update(payload).digest('hex')
}

/**
 * O cookie é "<conteúdo>.<assinatura>". Conteúdo do administrador: a validade.
 * Conteúdo do cliente: "client:<id>:<versão>:<validade>". O site do cliente
 * não vai no cookie; vem sempre do banco.
 */
export function createSessionToken(client?: { id: number; version: number }) {
  const expiresAt = Date.now() + SESSION_TTL_MS
  const payload = client ? `client:${client.id}:${client.version}:${expiresAt}` : String(expiresAt)
  return { token: `${payload}.${sign(payload)}`, maxAge: SESSION_TTL_MS / 1000 }
}

async function readSessionToken(token: string | undefined): Promise<Access | null> {
  if (!token || !isPasswordConfigured()) return null
  const [payload, signature] = token.split('.')
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return null

  const client = /^client:(\d+):(\d+):(\d+)$/.exec(payload)
  const expiresAt = Number(client ? client[3] : payload)
  if (!(expiresAt > Date.now())) return null
  if (!client) return { role: 'admin' }

  const session = await getClientSession(Number(client[1]), Number(client[2]))
  return session && { role: 'client', ...session }
}

export async function getAccess(): Promise<Access | null> {
  const store = await cookies()
  try {
    return await readSessionToken(store.get(SESSION_COOKIE)?.value)
  } catch (error) {
    console.error('[analytics] falha ao validar a sessão:', (error as Error).message)
    return null
  }
}

export async function isAdmin() {
  return (await getAccess())?.role === 'admin'
}

/** Site que a requisição pode ler. Para o cliente é sempre o dele, seja qual for o ?site= pedido. */
export function allowedSite(access: Access, params: URLSearchParams) {
  return access.role === 'client' ? access.site : siteParam(params)
}
