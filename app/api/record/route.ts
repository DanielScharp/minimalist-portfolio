import { gzipSync } from 'node:zlib'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { isBot } from '@/lib/analytics/bot'
import { isDatabaseConfigured } from '@/lib/analytics/db'
import { clientKey, rateLimit } from '@/lib/analytics/rate-limit'
import { MAX_CHUNK_BYTES, purgeOldRecordings, saveChunk } from '@/lib/analytics/recordings'

export const runtime = 'nodejs'

const metaSchema = z.object({
  sid: z.string().regex(/^[0-9a-f-]{36}$/i),
  seq: z.coerce.number().int().min(0).max(100_000),
  device: z.enum(['mobile', 'tablet', 'desktop']),
  vw: z.coerce.number().int().min(0).max(10_000),
  vh: z.coerce.number().int().min(0).max(10_000),
  path: z.string().startsWith('/').max(255),
  dur: z.coerce.number().int().min(0).max(4 * 60 * 60 * 1000),
})

const status = (code: number) => new NextResponse(null, { status: code })

/** Recebe lotes da gravação de sessão (eventos do rrweb compactados com gzip). */
export async function POST(request: Request) {
  if (isBot(request.headers.get('user-agent'))) return status(204)

  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  if (origin && host && new URL(origin).host !== host) return status(403)

  if (!rateLimit(`record:${clientKey(request)}`, 60, 60_000)) return status(429)

  const parsed = metaSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams))
  if (!parsed.success) return status(400)

  const declared = Number(request.headers.get('content-length') || 0)
  if (declared > MAX_CHUNK_BYTES) return status(413)
  let data = Buffer.from(await request.arrayBuffer())
  if (data.length === 0 || data.length > MAX_CHUNK_BYTES) return status(413)

  // Normalmente chega em gzip (assinatura 1f 8b). O último lote antes de sair
  // da página chega como JSON puro e é compactado aqui.
  const isGzip = data[0] === 0x1f && data[1] === 0x8b
  if (!isGzip) {
    try {
      if (!Array.isArray(JSON.parse(data.toString('utf8')))) return status(400)
    } catch {
      return status(400)
    }
    data = gzipSync(data)
  }

  if (!isDatabaseConfigured()) return status(204)

  try {
    const accepted = await saveChunk(parsed.data, data)
    purgeOldRecordings().catch((error) => console.error('[analytics] falha na limpeza:', error.message))
    // 409 avisa o navegador para parar de gravar esta sessão (limite de tamanho).
    return status(accepted ? 204 : 409)
  } catch (error) {
    console.error('[analytics] falha ao gravar sessão:', (error as Error).message)
    return status(204)
  }
}
