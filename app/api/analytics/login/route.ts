import { NextResponse } from 'next/server'
import {
  SESSION_COOKIE,
  checkPassword,
  createSessionToken,
  isPasswordConfigured,
} from '@/lib/analytics/auth'
import { authenticateClient } from '@/lib/analytics/clients'
import { isDatabaseConfigured } from '@/lib/analytics/db'
import { clientKey, rateLimit } from '@/lib/analytics/rate-limit'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  if (!isPasswordConfigured()) {
    return NextResponse.json(
      { message: 'Defina ANALYTICS_PASSWORD (mínimo de 8 caracteres) no ambiente.' },
      { status: 503 },
    )
  }

  if (!rateLimit(`login:${clientKey(request)}`, 10, 15 * 60_000)) {
    return NextResponse.json(
      { message: 'Muitas tentativas. Tente de novo em alguns minutos.' },
      { status: 429 },
    )
  }

  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown } | null
  const password = typeof body?.password === 'string' ? body.password.slice(0, 200) : ''
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : ''

  // Com e-mail é um cliente; só a senha é o administrador.
  let session: ReturnType<typeof createSessionToken>
  if (email) {
    if (!isDatabaseConfigured()) return NextResponse.json({ message: 'Banco de dados não configurado.' }, { status: 503 })
    // Limite também por e-mail, contra tentativas vindas de vários endereços.
    if (!rateLimit(`login-email:${email}`, 30, 15 * 60_000)) {
      return NextResponse.json({ message: 'Muitas tentativas. Tente de novo em alguns minutos.' }, { status: 429 })
    }
    try {
      const client = await authenticateClient(email, password)
      if (!client) return NextResponse.json({ message: 'E-mail ou senha incorretos.' }, { status: 401 })
      session = createSessionToken(client)
    } catch (error) {
      console.error('[analytics] falha no login:', (error as Error).message)
      return NextResponse.json({ message: 'Não foi possível entrar agora. Tente de novo.' }, { status: 500 })
    }
  } else {
    if (!checkPassword(password)) return NextResponse.json({ message: 'Senha incorreta.' }, { status: 401 })
    session = createSessionToken()
  }

  const { token, maxAge } = session
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge,
  })
  return response
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true })
  response.cookies.delete(SESSION_COOKIE)
  return response
}
