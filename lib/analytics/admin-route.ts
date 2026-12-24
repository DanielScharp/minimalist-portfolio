import { NextResponse } from 'next/server'
import { isAdmin } from './auth'
import { ClientError } from './clients'
import { isDatabaseConfigured } from './db'

/** Executa uma ação só do administrador e traduz os erros em respostas JSON. */
export async function adminAction(action: () => Promise<unknown>) {
  if (!(await isAdmin())) return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 })
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ message: 'Banco de dados não configurado (DB_USER, DB_PASSWORD, DB_NAME).' }, { status: 503 })
  }
  try {
    return NextResponse.json(await action())
  } catch (error) {
    if (error instanceof ClientError) return NextResponse.json({ message: error.message }, { status: error.status })
    console.error('[analytics] falha na gestão de acessos:', (error as Error).message)
    return NextResponse.json({ message: 'Não foi possível concluir. Tente de novo.' }, { status: 500 })
  }
}

/**
 * Corpo JSON da requisição. Exigir application/json força a pré-verificação de
 * CORS, que estas rotas não liberam: outro site não consegue agir em nome do administrador.
 */
export async function readJson(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    throw new ClientError('Envie os dados em JSON.', 415)
  }
  return request.json().catch(() => null)
}
