import { NextResponse } from 'next/server'
import { z } from 'zod'
import { CONTACT_KINDS } from '@/lib/analytics/contacts'
import { isBot } from '@/lib/analytics/bot'
import { getDb, isDatabaseConfigured } from '@/lib/analytics/db'
import { clientKey, rateLimit } from '@/lib/analytics/rate-limit'
import { corsHeaders, resolveSite } from '@/lib/analytics/sites'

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
  contacts: z.array(z.enum(CONTACT_KINDS)).max(CONTACT_KINDS.length).default([]),
})

const reply = (status: number, origin: string | null = null) =>
  new NextResponse(null, { status, headers: corsHeaders(origin) })

/** Pré-verificação CORS (navegadores antigos ou envio com outro Content-Type). */
export async function OPTIONS(request: Request) {
  const resolved = await resolveSite(request)
  return reply(resolved ? 204 : 403, resolved?.origin ?? null)
}

export async function POST(request: Request) {
  // Só aceita eventos dos sites cadastrados; o site vem da origem, não do corpo.
  const resolved = await resolveSite(request)
  if (!resolved) return reply(403)
  const { site, origin } = resolved

  // Bots e navegadores automatizados são descartados sem erro.
  if (isBot(request.headers.get('user-agent'))) return reply(204, origin)

  if (!rateLimit(`track:${clientKey(request)}`, 120, 60_000)) return reply(429, origin)

  const body = await request.text()
  if (body.length > MAX_BODY_BYTES) return reply(413, origin)

  let data: z.infer<typeof payloadSchema>
  try {
    data = payloadSchema.parse(JSON.parse(body))
  } catch {
    return reply(400, origin)
  }

  if (!isDatabaseConfigured()) return reply(204, origin)

  try {
    const db = await getDb()
    const view = data.view || null

    await db.execute(
      `INSERT INTO analytics_pageviews
         (id, site, session_id, path, view, referrer_host, device, viewport_w, viewport_h,
          page_h, max_scroll, duration_ms, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE
         max_scroll = GREATEST(max_scroll, VALUES(max_scroll)),
         duration_ms = GREATEST(duration_ms, VALUES(duration_ms)),
         page_h = GREATEST(page_h, VALUES(page_h)),
         updated_at = UTC_TIMESTAMP()`,
      [data.pv, site.id, data.sid, data.path, view, data.ref || null, data.device, data.vw, data.vh,
        data.ph, data.scroll, data.dur],
    )

    if (data.clicks.length > 0) {
      const rows = data.clicks.map((c) => [
        data.pv, site.id, data.path, view, data.device, c.x, c.y, c.t || null,
      ])
      await db.query(
        `INSERT INTO analytics_clicks (pageview_id, site, path, view, device, x_center, y, target, created_at)
         VALUES ${rows.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())').join(', ')}`,
        rows.flat(),
      )
    }

    if (data.contacts.length > 0) {
      // Repetir o mesmo canal na mesma visualização não gera outro registro.
      await db.query(
        `INSERT IGNORE INTO analytics_contacts (pageview_id, kind, site, session_id, path, view, created_at)
         VALUES ${data.contacts.map(() => '(?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())').join(', ')}`,
        data.contacts.flatMap((kind) => [data.pv, kind, site.id, data.sid, data.path, view]),
      )
    }
  } catch (error) {
    console.error('[analytics] falha ao gravar evento:', (error as Error).message)
  }

  return reply(204, origin)
}
