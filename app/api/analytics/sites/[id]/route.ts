import { adminAction } from '@/lib/analytics/admin-route'
import { deleteManagedSite } from '@/lib/analytics/clients'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

/** Remove um site cadastrado pelo painel, junto com os acessos dele. */
export async function DELETE(_request: Request, { params }: Context) {
  return adminAction(async () => {
    await deleteManagedSite((await params).id)
    return { ok: true }
  })
}
