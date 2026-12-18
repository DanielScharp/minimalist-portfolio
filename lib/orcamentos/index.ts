// Orçamentos publicados em /orcamento?id=<id>.
// O id é aleatório (128 bits, base64url) e não tem relação com o cliente: quem não recebeu o link não consegue adivinhá-lo.
// Para criar um novo id: node -e "console.log(require('crypto').randomBytes(16).toString('base64url'))"
import { PAGAMENTOS } from './regras'
import { APROVACAO, EMPRESA, blocosPropostaDeSite } from './padrao'
import type { Bloco, Orcamento } from './tipos'

// Labash: montado no protótipo (2026-0044, revisão 2, emitida em 18/12/2026) e trazido para cá pelo "Copiar para gerar PDF".
const blocosLabash = (): Bloco[] => {
  const base = blocosPropostaDeSite()
  const pega = <T extends Bloco['tipo']>(tipo: T) => base.find((b) => b.tipo === tipo) as Extract<Bloco, { tipo: T }>
  const inclusos = pega('inclusos')
  return [
    pega('capa'),
    pega('destaques'),
    pega('etapas'),
    { ...inclusos, itens: inclusos.itens.filter((i) => !i.startsWith('Instalação de mapa de calor') && i !== 'Mapa de localização') },
    pega('investimento'),
    pega('opcionais'),
    pega('texto'),
    pega('condicoes'),
    pega('materiais'),
    {
      tipo: 'portfolio',
      titulo: 'Projetos recentes',
      itens: [
        { t: 'Bocado burger', d: 'Site de hamburgueria artesanal com cardápio, pedidos pelo WhatsApp, reserva de mesas e horários.', url: 'https://bocado.danielscharp.com.br', img: '/orcamentos/projetos/bocado.jpg' },
        { t: 'Velluto Cucina Italiana', d: 'Site de restaurante italiano com a história da casa, pratos assinatura, noites regionais, cardápio e reservas pelo WhatsApp.', url: 'https://velluto.danielscharp.com.br', img: '/orcamentos/projetos/velluto.jpg' },
        { t: 'Trama Agência de Moda', d: 'Site de agência de modelos com casting aberto, campanhas, serviços para marcas, depoimentos e inscrição pelo WhatsApp.', url: 'https://trama.danielscharp.com.br', img: '/orcamentos/projetos/trama.jpg' },
      ],
    },
    pega('faq'),
    {
      tipo: 'portfolio',
      titulo: 'Portfólio',
      itens: [
        { t: 'Portfólio', d: 'Portfólio e blog de desenvolvedor full-stack, com currículo, projetos e contato.', url: 'https://danielscharp.com.br', img: '/orcamentos/projetos/danielscharp.jpg' },
      ],
    },
    APROVACAO,
  ]
}

const ORCAMENTOS: Record<string, Orcamento> = {
  aCnKLLRXZnLK8_vnkGJqSA: {
    numero: '2026-0044',
    revisao: 2,
    titulo: 'Site institucional para Labash2',
    cliente: 'Labash',
    emitidoEm: '2026-12-18T19:30:10.764Z',
    validadeDias: 15,
    pagamento: PAGAMENTOS.p5050,
    descontoPct: 0,
    empresa: { ...EMPRESA, documento: '512.250.308-70' },
    itens: [
      { id: 'site', nome: 'Site Institucional', descricao: 'Até 5 páginas: início, sobre, serviços, galeria e contato.', qtd: 1, preco: 4755, unidade: 'unico', opcional: false },
      { id: 'op-pagina', nome: 'Página adicional', descricao: 'Site Institucional já inclui até 5 páginas: início, sobre, serviços, galeria e contato. Qualquer página adicional será cobrado um valor adicional conforme estabelecido.', qtd: 1, preco: 250, unidade: 'unico', opcional: true },
      { id: 'op-monit', nome: 'Monitoramento de comportamento', descricao: 'Mapas de calor, gravações de sessão e relatório mensal com 3 a 5 sugestões de melhoria.', qtd: 1, preco: 150, unidade: 'mensal', opcional: true },
      { id: 'op-monit-mel', nome: 'Monitoramento + melhorias', descricao: 'Relatório mensal de comportamento e até 4 melhorias pequenas por mês aplicadas no site. Sai 23% mais barato que contratar os dois separados.', qtd: 1, preco: 300, unidade: 'mensal', opcional: true },
      { id: 'op-mel', nome: 'Plano mensal de melhorias', descricao: 'Até 4 melhorias pequenas por mês, sem monitoramento. Sai 25% mais barato que 4 pedidos avulsos.', qtd: 1, preco: 240, unidade: 'mensal', opcional: true },
      { id: 'op-avulsas', nome: 'Melhorias avulsas', descricao: 'Orçadas sob consulta a cada pedido, sem mensalidade. Valor mínimo de R$ 80 por pedido.', qtd: 1, preco: 80, unidade: 'minimo', opcional: true },
      { id: 'op-analise', nome: 'Análise inicial de comportamento', descricao: 'Análise única depois de 30 dias de dados, com relatório e plano de melhorias.', qtd: 1, preco: 300, unidade: 'unico', opcional: true },
      { id: 'op-manut-ess', nome: 'Manutenção Essencial', descricao: 'Correção de vulnerabilidades, atualização de dependências e bibliotecas, renovação e monitoramento do certificado SSL, backup do banco de dados e monitoramento de disponibilidade (uptime).', qtd: 1, preco: 99, unidade: 'mensal', opcional: true },
    ],
    blocos: blocosLabash(),
  },
}

const FORMATO_ID = /^[A-Za-z0-9_-]{22}$/

export function buscarOrcamento(id: string | undefined): Orcamento | null {
  if (!id || !FORMATO_ID.test(id) || !Object.hasOwn(ORCAMENTOS, id)) return null
  return ORCAMENTOS[id]
}
