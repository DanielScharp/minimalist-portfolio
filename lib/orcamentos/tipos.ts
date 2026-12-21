import type { Item, Pagamento } from './regras'

// r: resultado esperado (usado nas etapas)
export type Par = { t: string; d: string; r?: string }
export type Projeto = { t: string; d: string; url: string; img: string }

export type Bloco =
  | { tipo: 'capa'; sobretitulo: string; titulo: string; subtitulo: string }
  | { tipo: 'texto'; titulo: string; corpo: string }
  | { tipo: 'destaques'; titulo: string; itens: Par[] }
  | { tipo: 'etapas'; titulo: string; itens: Par[]; sobretitulo?: string; intro?: string; nota?: string }
  | { tipo: 'inclusos'; titulo: string; itens: string[] }
  | { tipo: 'investimento'; titulo: string; nota: string }
  | { tipo: 'opcionais'; titulo: string; intro: string }
  | { tipo: 'materiais'; titulo: string; itens: string[]; intro?: string }
  | { tipo: 'condicoes'; titulo: string; itens: string[]; mostrarPagamento?: boolean }
  | { tipo: 'portfolio'; titulo: string; itens: Projeto[] }
  | { tipo: 'faq'; titulo: string; itens: Par[]; sobretitulo?: string }
  | { tipo: 'aprovacao'; titulo: string; texto: string; detalhado?: boolean; garantias?: string[] }
  // Mostra o estudo prévio da marca do cliente: o que entendi e como isso vira decisão no projeto.
  | { tipo: 'estudo'; sobretitulo: string; titulo: string; intro: string; itens: Par[]; fecho?: string }
  | { tipo: 'numeros'; itens: Par[] }
  // Pilares do estudo da marca: observação (d) e a decisão de projeto que ela gerou (r).
  | { tipo: 'pilares'; sobretitulo: string; titulo: string; intro: string; itens: Par[]; fecho?: string }
  // Mapa das páginas do site proposto.
  | { tipo: 'solucao'; sobretitulo: string; titulo: string; intro: string; paginas: { nome: string; papel: string; texto: string; conteudo: string[] }[]; fecho?: string }
  | { tipo: 'entregaveis'; sobretitulo: string; titulo: string; intro: string; itens: Par[] }
  | { tipo: 'projetos'; sobretitulo: string; titulo: string; intro: string; itens: Projeto[]; mais?: { texto: string; url: string } }
  | { tipo: 'investimentoDestaque'; sobretitulo: string; titulo: string; rotulo: string; descricao: string; porque: string }
  // Serviços complementares agrupados por categoria; ids apontam para itens opcionais do orçamento.
  | { tipo: 'adicionais'; sobretitulo: string; titulo: string; intro: string; grupos: GrupoAdicionais[]; regras?: string }

export type GrupoAdicionais = { titulo: string; descricao: string; ids: string[]; nota?: string }

export type Empresa = {
  nome: string
  razaoSocial: string
  documento: string
  email: string
  telefone: string
  whatsapp: string // só dígitos, com DDI: usado no link wa.me
  cidade: string
  marca: string
}

// Identidade visual do cliente, para propostas que "vestem" a marca dele.
export type MarcaCliente = {
  tema: 'labash'
  nome: string
  logo: string // caminho em /public
  logoLargura: number
  logoAltura: number
}

export type Orcamento = {
  numero: string
  revisao: number
  titulo: string
  cliente: string
  emitidoEm: string // ISO
  validadeDias: number
  pagamento: Pagamento
  descontoPct: number
  empresa: Empresa
  itens: Item[]
  blocos: Bloco[]
  marcaCliente?: MarcaCliente
  /** Esconde o número da revisão na capa, no rodapé e na mensagem de aprovação. */
  ocultarRevisao?: boolean
  /** Substitui o texto do rodapé (razão social, documento e número). */
  rodape?: string
  /** Nome mostrado na central de métricas (/painel). */
  rotuloPainel?: string
}
