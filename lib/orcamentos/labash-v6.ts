// Labash, versão 6: igual à versão 5, só com a logo nova da Labash (enviada por Daniel em 21/12/2026).
import { LABASH_V5 } from './labash-v5'
import type { Orcamento } from './tipos'

export const LABASH_V6: Orcamento = {
  ...LABASH_V5,
  rotuloPainel: 'Orçamento 2026-01 · Labash (versão 6, logo nova)',
  marcaCliente: { tema: 'labash', nome: 'Labash', logo: '/orcamentos/marcas/labash-nova.png', logoLargura: 808, logoAltura: 194 },
}
