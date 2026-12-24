import { NextResponse } from 'next/server'
import { allowedSite, getAccess } from '@/lib/analytics/auth'
import { isDatabaseConfigured } from '@/lib/analytics/db'
import { clampDays, getHeatmap, getScrollReach } from '@/lib/analytics/queries'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const DEVICES = ['mobile', 'tablet', 'desktop']

export async function GET(request: Request) {
  const access = await getAccess()
  if (!access) return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 })
  if (!isDatabaseConfigured()) return NextResponse.json({ points: [], reach: [], pageHeight: 0 })

  const params = new URL(request.url).searchParams
  const path = params.get('path') || '/'
  const device = params.get('device') || 'desktop'
  if (!path.startsWith('/') || !DEVICES.includes(device)) {
    return NextResponse.json({ message: 'Parâmetros inválidos.' }, { status: 400 })
  }

  try {
    const filters = {
      site: allowedSite(access, params),
      path,
      view: params.get('view') || null,
      device,
      days: clampDays(params.get('days')),
    }
    const [points, scroll] = await Promise.all([getHeatmap(filters), getScrollReach(filters)])
    return NextResponse.json({ points, reach: scroll.reach, pageHeight: scroll.pageHeight })
  } catch (error) {
    console.error('[analytics] falha no mapa de calor:', (error as Error).message)
    return NextResponse.json({ message: 'Não foi possível ler o banco de dados.' }, { status: 500 })
  }
}
