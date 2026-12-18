import { NextResponse } from 'next/server'
import { z } from 'zod'
import { isBot } from '@/lib/analytics/bot'
import { getDb, isDatabaseConfigured } from '@/lib/analytics/db'
import { clientKey, rateLimit } from '@/lib/analytics/rate-limit'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = 16_000
const uuid = z.string().regex(/^[0-9a-f-]{36}$/i)

const payloadSchema = z.object({
  pv: uuid,
  sid: uuid,
  path: z.string().startsWith('/').max(255),
  view: z.string().max(64).nullable().optional(),
  ref: z.string().max(255).nullable().optional(),
  device: z.enum(['mobile', 'tablet', 'desktop']),
  vw: z.number().int().min(0).max(10_000),
  vh: z.number().int().min(0).max(10_000),
  ph: z.number().int().min(0).max(200_000),
  scroll: z.number().int().min(0).max(100),
  dur: z.number().int().min(0).max(4 * 60 * 60 * 1000),
  clicks: z
    .array(
      z.object({
        x: z.number().int().min(-5_000).max(5_000),
        y: z.number().int().min(0).max(200_000),
        t: z.string().max(160).nullable().optional(),
      }),
    )
    .max(50)
    .default([]),
})

const noContent = () => new NextResponse(null, { status: 204 })

export async function POST(request: Request) {
  // Bots e navegadores automatizados são descartados sem erro.
  if (isBot(request.headers.get('user-agent'))) return noContent()

  // Só aceita eventos enviados pelo próprio site.
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  if (origin && host && new URL(origin).host !== host) {
    return new NextResponse(null, { status: 403 })
  }

  if (!rateLimit(`track:${clientKey(request)}`, 120, 60_000)) {
    return new NextResponse(null, { status: 429 })
  }

  const body = await request.text()
  if (body.length > MAX_BODY_BYTES) return new NextResponse(null, { status: 413 })

  let data: z.infer<typeof payloadSchema>
  try {
    data = payloadSchema.parse(JSON.parse(body))
  } catch {
    return new NextResponse(null, { status: 400 })
  }

  if (!isDatabaseConfigured()) return noContent()

  try {
    const db = await getDb()
    const view = data.view || null

    await db.execute(
      `INSERT INTO analytics_pageviews
         (id, session_id, path, view, referrer_host, device, viewport_w, viewport_h,
          page_h, max_scroll, duration_ms, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE
         max_scroll = GREATEST(max_scroll, VALUES(max_scroll)),
         duration_ms = GREATEST(duration_ms, VALUES(duration_ms)),
         page_h = GREATEST(page_h, VALUES(page_h)),
         updated_at = UTC_TIMESTAMP()`,
      [data.pv, data.sid, data.path, view, data.ref || null, data.device, data.vw, data.vh,
        data.ph, data.scroll, data.dur],
    )

    if (data.clicks.length > 0) {
      const rows = data.clicks.map((c) => [
        data.pv, data.path, view, data.device, c.x, c.y, c.t || null,
      ])
      await db.query(
        `INSERT INTO analytics_clicks (pageview_id, path, view, device, x_center, y, target, created_at)
         VALUES ${rows.map(() => '(?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())').join(', ')}`,
        rows.flat(),
      )
    }
  } catch (error) {
    console.error('[analytics] falha ao gravar evento:', (error as Error).message)
  }

  return noContent()
}
