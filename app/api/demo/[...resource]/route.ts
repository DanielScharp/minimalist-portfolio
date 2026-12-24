import { NextResponse } from 'next/server'
import { DEMO_SITE, getDemoHeatmap, getDemoRecordingEvents, getDemoSummary, listDemoRecordings } from '@/lib/analytics/demo'
import { clampDays } from '@/lib/analytics/queries'
import { RETENTION_DAYS } from '@/lib/analytics/recordings'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ resource: string[] }> }

/** Mesmas respostas de /api/analytics, com dados fictícios e sem login. Só leitura. */
export async function GET(request: Request, { params }: Context) {
  const [resource, id] = (await params).resource
  const query = new URL(request.url).searchParams
  const days = clampDays(query.get('days'))
  const body = answer(resource, id, query, days)
  return body ? NextResponse.json(body) : NextResponse.json({ message: 'Não encontrado.' }, { status: 404 })
}

function answer(resource: string, id: string | undefined, query: URLSearchParams, days: number) {
  if (resource === 'recordings' && id !== undefined) {
    const events = getDemoRecordingEvents(id)
    return events && { events }
  }
  if (id !== undefined) return null
  switch (resource) {
    case 'sites':
      return { sites: [DEMO_SITE] }
    case 'summary':
      return getDemoSummary(days)
    case 'heatmap':
      return getDemoHeatmap(query.get('path') ?? '/', query.get('device') ?? 'desktop', days)
    case 'recordings':
      return { recordings: listDemoRecordings(), retentionDays: RETENTION_DAYS }
    default:
      return null
  }
}
