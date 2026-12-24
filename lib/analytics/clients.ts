import type { ResultSetHeader } from 'mysql2/promise'
import { getDb } from './db'
import { generatePassword, hashPassword, verifyPassword } from './passwords'
import { MAIN_SITE_ID, isHostRegistered, listSites, parseDomain, refreshManagedSites } from './sites'

/** Acesso de um cliente ao painel: um único site, só para leitura. */
export type AnalyticsClient = {
  id: number
  email: string
  site: string
  active: boolean
  lastLoginAt: string | null
  createdAt: string
}

/** Erro com mensagem pronta para aparecer no painel. */
export class ClientError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message)
  }
}

type Row = Record<string, unknown>

async function findRow(where: 'id' | 'email', value: string | number) {
  const db = await getDb()
  const [rows] = await db.query(`SELECT * FROM analytics_clients WHERE ${where} = ?`, [value])
  return (rows as Row[])[0] ?? null
}

export async function listClients(): Promise<AnalyticsClient[]> {
  const db = await getDb()
  const [rows] = await db.query(
    'SELECT id, email, site, active, last_login_at, created_at FROM analytics_clients ORDER BY created_at DESC, id DESC',
  )
  return (rows as Row[]).map((r) => ({
    id: Number(r.id),
    email: String(r.email),
    site: String(r.site),
    active: Boolean(r.active),
    lastLoginAt: r.last_login_at ? String(r.last_login_at) : null,
    createdAt: String(r.created_at),
  }))
}

type NewClient = { email: string; siteId?: string; newSite?: { name: string; domain: string } }

/** Cria o acesso e, se for um domínio novo, cadastra o site junto. Devolve a senha, que só existe aqui: o banco guarda o hash. */
export async function createClient({ email, siteId, newSite }: NewClient) {
  if (await findRow('email', email)) throw new ClientError('Já existe um acesso com esse e-mail.', 409)

  let site = siteId ?? ''
  let host: string | null = null
  if (newSite) {
    const domain = parseDomain(newSite.domain)
    if (!domain) throw new ClientError('Domínio inválido. Use algo como cliente.com.br.')
    if (await isHostRegistered(domain.host)) {
      throw new ClientError('Esse domínio já está cadastrado. Escolha o site na lista.', 409)
    }
    site = domain.id
    host = domain.host
  } else if (site === MAIN_SITE_ID || !(await listSites()).some((s) => s.id === site)) {
    throw new ClientError('Escolha um site da lista.')
  }

  const password = generatePassword()
  const passwordHash = await hashPassword(password)
  const connection = await (await getDb()).getConnection()
  try {
    await connection.beginTransaction()
    if (newSite && host) {
      await connection.execute(
        'INSERT INTO analytics_sites (id, name, host, created_at) VALUES (?, ?, ?, UTC_TIMESTAMP())',
        [site, newSite.name, host],
      )
    }
    await connection.execute(
      'INSERT INTO analytics_clients (site, email, password_hash, created_at) VALUES (?, ?, ?, UTC_TIMESTAMP())',
      [site, email, passwordHash],
    )
    await connection.commit()
  } catch (error) {
    await connection.rollback()
    if ((error as { code?: string }).code === 'ER_DUP_ENTRY') {
      throw new ClientError('Esse e-mail ou domínio já está cadastrado.', 409)
    }
    throw error
  } finally {
    connection.release()
  }
  refreshManagedSites()
  return { email, site, password }
}

/** Gera outra senha e encerra as sessões abertas com a anterior. */
export async function resetClientPassword(id: number) {
  const row = await findRow('id', id)
  if (!row) throw new ClientError('Acesso não encontrado.', 404)
  const password = generatePassword()
  const db = await getDb()
  await db.execute(
    'UPDATE analytics_clients SET password_hash = ?, session_version = session_version + 1 WHERE id = ?',
    [await hashPassword(password), id],
  )
  return { email: String(row.email), site: String(row.site), password }
}

/** Pausar também encerra as sessões abertas: reativar exige novo login. */
export async function setClientActive(id: number, active: boolean) {
  const db = await getDb()
  const [result] = await db.execute<ResultSetHeader>(
    'UPDATE analytics_clients SET active = ?, session_version = session_version + 1 WHERE id = ?',
    [active ? 1 : 0, id],
  )
  if (result.affectedRows === 0) throw new ClientError('Acesso não encontrado.', 404)
}

export async function deleteClient(id: number) {
  const db = await getDb()
  await db.execute('DELETE FROM analytics_clients WHERE id = ?', [id])
}

/** Para de coletar o site e remove os acessos a ele. As métricas já gravadas ficam. */
export async function deleteManagedSite(id: string) {
  const db = await getDb()
  const [result] = await db.execute<ResultSetHeader>('DELETE FROM analytics_sites WHERE id = ?', [id])
  if (result.affectedRows === 0) throw new ClientError('Só dá para remover sites cadastrados pelo painel.', 404)
  await db.execute('DELETE FROM analytics_clients WHERE site = ?', [id])
  refreshManagedSites()
}

/** Confere e-mail e senha; devolve os dados da sessão ou null. */
export async function authenticateClient(email: string, password: string) {
  const row = await findRow('email', email)
  const valid = await verifyPassword(password, row ? String(row.password_hash) : null)
  if (!row || !valid || !row.active) return null
  const db = await getDb()
  await db.execute('UPDATE analytics_clients SET last_login_at = UTC_TIMESTAMP() WHERE id = ?', [Number(row.id)])
  return { id: Number(row.id), version: Number(row.session_version) }
}

/** Site que a sessão pode ver agora, lido do banco a cada requisição: pausar ou remover vale na hora. */
export async function getClientSession(id: number, version: number) {
  const row = await findRow('id', id)
  if (!row || !row.active || Number(row.session_version) !== version) return null
  return { email: String(row.email), site: String(row.site) }
}
