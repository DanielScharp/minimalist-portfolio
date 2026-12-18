// Orçamentos publicados em /orcamento?id=<id>.
// O id é aleatório (128 bits, base64url) e não tem relação com o cliente: quem não recebeu o link não consegue adivinhá-lo.
// Para criar um novo id: node -e "console.log(require('crypto').randomBytes(16).toString('base64url'))"
import { PAGAMENTOS } from './regras'
import { EMPRESA, OPCIONAIS_SITE, blocosPropostaDeSite } from './padrao'
import type { Orcamento } from './tipos'

const ORCAMENTOS: Record<string, Orcamento> = {
  aCnKLLRXZnLK8_vnkGJqSA: {
    numero: '2026-0043',
    revisao: 1,
    titulo: 'Site institucional para Labash2',
    cliente: 'Labash2',
    emitidoEm: '2026-12-18T15:00:00-03:00',
    validadeDias: 15,
    pagamento: PAGAMENTOS.p5050,
    descontoPct: 0,
    empresa: EMPRESA,
    itens: [
      { id: 'site', nome: 'Site Institucional', descricao: 'Até 5 páginas: início, sobre, serviços, galeria e contato.', qtd: 1, preco: 1800, unidade: 'unico', opcional: false },
      ...OPCIONAIS_SITE,
    ],
    blocos: blocosPropostaDeSite(),
  },
}

const FORMATO_ID = /^[A-Za-z0-9_-]{22}$/

export function buscarOrcamento(id: string | undefined): Orcamento | null {
  if (!id || !FORMATO_ID.test(id) || !Object.hasOwn(ORCAMENTOS, id)) return null
  return ORCAMENTOS[id]
}
