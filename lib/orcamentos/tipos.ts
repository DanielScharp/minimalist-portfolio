import type { Item, Pagamento } from './regras'

export type Par = { t: string; d: string }
export type Projeto = { t: string; d: string; url: string; img: string }

export type Bloco =
  | { tipo: 'capa'; sobretitulo: string; titulo: string; subtitulo: string }
  | { tipo: 'texto'; titulo: string; corpo: string }
  | { tipo: 'destaques'; titulo: string; itens: Par[] }
  | { tipo: 'etapas'; titulo: string; itens: Par[] }
  | { tipo: 'inclusos'; titulo: string; itens: string[] }
  | { tipo: 'investimento'; titulo: string; nota: string }
  | { tipo: 'opcionais'; titulo: string; intro: string }
  | { tipo: 'materiais'; titulo: string; itens: string[] }
  | { tipo: 'condicoes'; titulo: string; itens: string[] }
  | { tipo: 'portfolio'; titulo: string; itens: Projeto[] }
  | { tipo: 'faq'; titulo: string; itens: Par[] }
  | { tipo: 'aprovacao'; titulo: string; texto: string }
  // Mostra o estudo prévio da marca do cliente: o que entendi e como isso vira decisão no projeto.
  | { tipo: 'estudo'; sobretitulo: string; titulo: string; intro: string; itens: Par[]; fecho?: string }
  | { tipo: 'numeros'; itens: Par[] }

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
}
