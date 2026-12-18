import { NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/analytics/auth'
import { isDatabaseConfigured } from '@/lib/analytics/db'
import { clampDays } from '@/lib/analytics/queries'
import { RETENTION_DAYS, listRecordings } from '@/lib/analytics/recordings'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (!(await isAuthenticated())) return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 })
  if (!isDatabaseConfigured()) return NextResponse.json({ recordings: [], retentionDays: RETENTION_DAYS })

  try {
    const days = clampDays(new URL(request.url).searchParams.get('days'))
    return NextResponse.json({ recordings: await listRecordings(days), retentionDays: RETENTION_DAYS })
  } catch (error) {
    console.error('[analytics] falha ao listar gravações:', (error as Error).message)
    return NextResponse.json({ message: 'Não foi possível ler as gravações.' }, { status: 500 })
  }
}
