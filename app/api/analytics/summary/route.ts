import { NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/analytics/auth'
import { isDatabaseConfigured } from '@/lib/analytics/db'
import { clampDays, getSummary } from '@/lib/analytics/queries'
import { siteParam } from '@/lib/analytics/sites'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (!(await isAuthenticated())) return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 })
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ message: 'Banco de dados não configurado (DB_USER, DB_PASSWORD, DB_NAME).' }, { status: 503 })
  }
  const params = new URL(request.url).searchParams
  const days = clampDays(params.get('days'))
  try {
    return NextResponse.json(await getSummary(siteParam(params), days))
  } catch (error) {
    console.error('[analytics] falha no resumo:', (error as Error).message)
    return NextResponse.json({ message: 'Não foi possível ler o banco de dados.' }, { status: 500 })
  }
}
