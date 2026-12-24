import { z } from 'zod'
import { adminAction, readJson } from '@/lib/analytics/admin-route'
import { ClientError, createClient, listClients } from '@/lib/analytics/clients'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const newClientSchema = z
  .object({
    email: z.string().trim().toLowerCase().email('E-mail inválido.').max(160),
    siteId: z.string().max(64).optional(),
    newSite: z
      .object({
        name: z.string().trim().min(1, 'Informe o nome do site.').max(80),
        domain: z.string().trim().min(1, 'Informe o domínio do site.').max(300),
      })
      .optional(),
  })
  .refine((data) => Boolean(data.siteId) !== Boolean(data.newSite), 'Escolha um site ou cadastre um novo.')

export async function GET() {
  return adminAction(async () => ({ clients: await listClients() }))
}

export async function POST(request: Request) {
  return adminAction(async () => {
    const parsed = newClientSchema.safeParse(await readJson(request))
    if (!parsed.success) throw new ClientError(parsed.error.issues[0]?.message ?? 'Dados inválidos.')
    return createClient(parsed.data)
  })
}
