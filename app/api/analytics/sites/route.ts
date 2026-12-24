import { NextResponse } from 'next/server'
import { getAccess } from '@/lib/analytics/auth'
import { isDatabaseConfigured } from '@/lib/analytics/db'
import { getSiteVolumes } from '@/lib/analytics/queries'
import { MAIN_SITE_ID, getSite, listSites } from '@/lib/analytics/sites'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Sites da central de métricas, com o volume dos últimos 30 dias. O cliente recebe só o dele. */
export async function GET() {
  const access = await getAccess()
  if (!access) return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 })

  if (access.role === 'client') {
    const site = await getSite(access.site)
    return NextResponse.json({ sites: site ? [site] : [] })
  }

  let volumes = new Map<string, number>()
  if (isDatabaseConfigured()) {
    try {
      volumes = await getSiteVolumes(30)
    } catch (error) {
      console.error('[analytics] falha ao contar sites:', (error as Error).message)
    }
  }

  const sites = (await listSites()).map((site) => ({ ...site, views: volumes.get(site.id) ?? 0 }))
  // Sites que têm dados mas saíram da lista continuam visíveis no painel.
  for (const [id, views] of volumes) {
    if (!sites.some((site) => site.id === id)) sites.push({ id, name: id, host: '', origin: '', views })
  }
  sites.sort((a, b) => (a.id === MAIN_SITE_ID ? -1 : b.id === MAIN_SITE_ID ? 1 : b.views - a.views))
  return NextResponse.json({ sites })
}
