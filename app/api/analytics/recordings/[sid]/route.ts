import { NextResponse } from 'next/server'
import { getAccess, isAdmin } from '@/lib/analytics/auth'
import { deleteRecordings, getRecordingEvents, getRecordingSite } from '@/lib/analytics/recordings'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ sid: string }> }
const SID = /^[0-9a-f-]{36}$/i

export async function GET(_request: Request, { params }: Context) {
  const access = await getAccess()
  if (!access) return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 })
  const { sid } = await params
  if (!SID.test(sid)) return NextResponse.json({ message: 'Sessão inválida.' }, { status: 400 })

  try {
    // O cliente só abre gravações do próprio site; para as demais, a resposta é a mesma de uma que não existe.
    if (access.role === 'client' && (await getRecordingSite(sid)) !== access.site) {
      return NextResponse.json({ message: 'Gravação não encontrada.' }, { status: 404 })
    }
    return NextResponse.json({ events: await getRecordingEvents(sid) })
  } catch (error) {
    console.error('[analytics] falha ao ler gravação:', (error as Error).message)
    return NextResponse.json({ message: 'Não foi possível ler a gravação.' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await isAdmin())) return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 })
  const { sid } = await params
  if (!SID.test(sid)) return NextResponse.json({ message: 'Sessão inválida.' }, { status: 400 })
  await deleteRecordings([sid])
  return NextResponse.json({ ok: true })
}
