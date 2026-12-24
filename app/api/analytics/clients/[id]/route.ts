import { z } from 'zod'
import { adminAction, readJson } from '@/lib/analytics/admin-route'
import { ClientError, deleteClient, resetClientPassword, setClientActive } from '@/lib/analytics/clients'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

const changeSchema = z.union([
  z.object({ resetPassword: z.literal(true) }).strict(),
  z.object({ active: z.boolean() }).strict(),
])

async function clientId(params: Context['params']) {
  const { id } = await params
  if (!/^\d{1,9}$/.test(id)) throw new ClientError('Acesso inválido.')
  return Number(id)
}

/** Gera uma senha nova ou pausa/reativa o acesso. */
export async function PATCH(request: Request, { params }: Context) {
  return adminAction(async () => {
    const id = await clientId(params)
    const parsed = changeSchema.safeParse(await readJson(request))
    if (!parsed.success) throw new ClientError('Dados inválidos.')
    if ('resetPassword' in parsed.data) return resetClientPassword(id)
    await setClientActive(id, parsed.data.active)
    return { ok: true }
  })
}

export async function DELETE(_request: Request, { params }: Context) {
  return adminAction(async () => {
    await deleteClient(await clientId(params))
    return { ok: true }
  })
}
