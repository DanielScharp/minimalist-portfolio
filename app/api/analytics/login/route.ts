import { NextResponse } from 'next/server'
import {
  SESSION_COOKIE,
  checkPassword,
  createSessionToken,
  isPasswordConfigured,
} from '@/lib/analytics/auth'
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

  const { password } = (await request.json().catch(() => ({}))) as { password?: string }
  if (typeof password !== 'string' || !checkPassword(password)) {
    return NextResponse.json({ message: 'Senha incorreta.' }, { status: 401 })
  }

  const { token, maxAge } = createSessionToken()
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
