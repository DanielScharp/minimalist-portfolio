// Orçamentos publicados em /orcamento?id=<id>.
// O id é aleatório (128 bits, base64url) e não tem relação com o cliente: quem não recebeu o link não consegue adivinhá-lo.
// Para criar um novo id: node -e "console.log(require('crypto').randomBytes(16).toString('base64url'))"
import { PAGAMENTOS } from './regras'
import { APROVACAO, EMPRESA, blocosPropostaDeSite } from './padrao'
import type { Item } from './regras'
import { LABASH_V2 } from './labash-v2'
import { LABASH_V5 } from './labash-v5'
import { LABASH_V6 } from './labash-v6'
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

const ITENS_LABASH: Item[] = [
  { id: 'site', nome: 'Site Institucional', descricao: 'Até 5 páginas: início, sobre, serviços, galeria e contato.', qtd: 1, preco: 4755, unidade: 'unico', opcional: false },
  { id: 'op-pagina', nome: 'Página adicional', descricao: 'Site Institucional já inclui até 5 páginas: início, sobre, serviços, galeria e contato. Qualquer página adicional será cobrado um valor adicional conforme estabelecido.', qtd: 1, preco: 250, unidade: 'unico', opcional: true, quantidadeMaxima: 20 },
  { id: 'op-monit', nome: 'Monitoramento de comportamento', descricao: 'Mapas de calor, gravações de sessão e relatório mensal com 3 a 5 sugestões de melhoria.', qtd: 1, preco: 150, unidade: 'mensal', opcional: true },
  { id: 'op-monit-mel', nome: 'Monitoramento + melhorias', descricao: 'Relatório mensal de comportamento e até 4 melhorias pequenas por mês aplicadas no site. Sai 23% mais barato que contratar os dois separados.', qtd: 1, preco: 300, unidade: 'mensal', opcional: true },
  { id: 'op-mel', nome: 'Plano mensal de melhorias', descricao: 'Até 4 melhorias pequenas por mês, sem monitoramento. Sai 25% mais barato que 4 pedidos avulsos.', qtd: 1, preco: 240, unidade: 'mensal', opcional: true },
  { id: 'op-avulsas', nome: 'Melhorias avulsas', descricao: 'Orçadas sob consulta a cada pedido, sem mensalidade. Valor mínimo de R$ 80 por pedido.', qtd: 1, preco: 80, unidade: 'minimo', opcional: true },
  { id: 'op-analise', nome: 'Análise inicial de comportamento', descricao: 'Análise única depois de 30 dias de dados, com relatório e plano de melhorias.', qtd: 1, preco: 300, unidade: 'unico', opcional: true },
  { id: 'op-manut-ess', nome: 'Manutenção Essencial', descricao: 'Correção de vulnerabilidades, atualização de dependências e bibliotecas, renovação e monitoramento do certificado SSL, backup do banco de dados e monitoramento de disponibilidade (uptime).', qtd: 1, preco: 99, unidade: 'mensal', opcional: true },
]

// Versão "vestida" com a identidade da Labash: mesmos itens e condições, com o estudo prévio da marca.
const blocosLabashMarca = (): Bloco[] => {
  const base = blocosLabash()
  const pega = <T extends Bloco['tipo']>(tipo: T) => base.find((b) => b.tipo === tipo) as Extract<Bloco, { tipo: T }>
  const resto = base.filter((b) => !['capa', 'destaques', 'etapas', 'aprovacao'].includes(b.tipo))
  return [
    {
      tipo: 'capa',
      sobretitulo: 'Proposta comercial · Site institucional',
      titulo: 'Um site que se veste da {cliente}.',
      subtitulo: 'Vocês vestem a marca dos clientes. Esta proposta é sobre vestir a de vocês: um site com o mesmo rigor da operação, a mesma voz e a mesma identidade, do primeiro clique até o WhatsApp.',
    },
    {
      tipo: 'numeros',
      itens: [
        { t: '15 dias', d: 'úteis de desenvolvimento, contados a partir dos materiais' },
        { t: '5 páginas', d: 'incluídas no projeto, com página adicional se precisar' },
        { t: '2 rodadas', d: 'de ajustes sobre o site pronto' },
        { t: 'Código próprio', d: 'sem construtor pago por mês: leve, seguro e de vocês' },
      ],
    },
    {
      tipo: 'estudo',
      sobretitulo: 'Antes de falar da minha entrega',
      titulo: 'O que eu entendi da Labash.',
      intro: 'Antes de montar esta proposta, estudei o site, o posicionamento e o jeito de falar de vocês. É daqui que saem as decisões de design e de conteúdo do projeto.',
      itens: [
        { t: 'Vestir é o conceito', d: 'Labash vem do hebraico לָבַשׁ, vestir. O site usa isso como fio condutor: a agência aparece como quem se ajusta à marca do cliente, não como uma vitrine de serviços.' },
        { t: '360° sob o mesmo teto', d: 'Mídia, criação, social, dados, audiovisual e estratégia precisam aparecer como uma operação só. A navegação mostra as seis frentes conectadas, sem parecer seis agências.' },
        { t: 'Disciplina de cabine de comando', d: 'QRH, IMR e acompanhamento diário mostram rigor. O site traduz isso em provas concretas: método, números e processo, com o cuidado de um checklist.' },
        { t: 'Um setor exigente como padrão', d: 'Grupo Fleury, a+, Pardini e outras marcas de saúde mostram o nível de exigência. Textos e claims ganham cuidado extra, e as marcas atendidas viram prova social.' },
        { t: 'Gente decide, IA acelera', d: 'A posição clara sobre IA é um diferencial e ganha espaço próprio no site, com a frase de vocês: a IA corre, o tato humano decide.' },
        { t: 'Voz curta, com ponto final', d: 'Frases diretas, títulos fortes e nada de proposta de gaveta. Toda a escrita segue esse tom, com o WhatsApp sempre à mão.' },
      ],
      fecho: 'Generosidade no porquê. Rigor no como. É assim que eu vou construir o site de vocês.',
    },
    { ...pega('etapas'), titulo: 'Plano de voo do projeto' },
    ...resto,
    { ...pega('aprovacao'), titulo: 'Pronto para vestir a Labash.' },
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
    itens: ITENS_LABASH,
    blocos: blocosLabash(),
  },
  // Mesma proposta, vestida com a identidade visual da Labash e com o estudo prévio da marca.
  QPQAFVl58aI97KStOwmW5g: {
    numero: '2026-0044',
    revisao: 3,
    titulo: 'Site institucional para Labash2',
    cliente: 'Labash',
    emitidoEm: '2026-12-19T04:00:00.000Z',
    validadeDias: 15,
    pagamento: PAGAMENTOS.p5050,
    descontoPct: 0,
    empresa: { ...EMPRESA, documento: '512.250.308-70' },
    itens: ITENS_LABASH,
    blocos: blocosLabashMarca(),
    marcaCliente: { tema: 'labash', nome: 'Labash', logo: '/orcamentos/marcas/labash.png', logoLargura: 839, logoAltura: 223 },
  },  // Segunda versão vestida com a marca: narrativa comercial reescrita (revisão 4).
  '7exeuz56ByGFJ_38iguTgw': LABASH_V2,
  // Versão 5: ajustes de Daniel sobre a versão 4 (número 2026-01, sem revisão visível).
  BNYzDOl446qtWRrrCFpL2w: LABASH_V5,
  // Versão 6: a versão 5 com a logo nova da Labash.
  QOpgOfafkCAr1LD8mCJb_w: LABASH_V6,
}

const FORMATO_ID = /^[A-Za-z0-9_-]{22}$/

export function buscarOrcamento(id: string | undefined): Orcamento | null {
  if (!id || !FORMATO_ID.test(id) || !Object.hasOwn(ORCAMENTOS, id)) return null
  return ORCAMENTOS[id]
}

/** Nome do orçamento na central de métricas (/painel), que guarda só o id. */
export function rotuloOrcamento(id: string): string | null {
  const o = buscarOrcamento(id)
  if (!o) return null
  return o.rotuloPainel ?? `${o.numero} · revisão ${o.revisao} · ${o.cliente}`
}
