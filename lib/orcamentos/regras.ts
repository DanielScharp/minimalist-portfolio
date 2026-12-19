// Regras de cálculo dos orçamentos estáticos. Espelham as do protótipo da plataforma de orçamentos,
// para que a página publicada aqui mostre os mesmos valores do orçamento montado lá.

export type Unidade = 'unico' | 'mensal' | 'anual' | 'hora' | 'percent' | 'minimo'

export type Item = {
  id: string
  nome: string
  descricao?: string
  qtd: number
  preco: number
  unidade: Unidade
  opcional: boolean
  // Opcional em que o cliente escolhe a quantidade na aprovação (ex.: páginas adicionais). Até este máximo.
  quantidadeMaxima?: number
}

export type Pagamento = {
  id: 'p5050' | 'p3x' | 'pvista'
  nome: string
  partes: number[]
  rotulos: string[]
  descontoAVista: number
}

export const PAGAMENTOS: Record<Pagamento['id'], Pagamento> = {
  p5050: { id: 'p5050', nome: '50% na aprovação + 50% na entrega', partes: [50, 50], rotulos: ['Na aprovação', 'Na entrega'], descontoAVista: 5 },
  p3x: { id: 'p3x', nome: 'Entrada de 40% + 2 parcelas de 30%', partes: [40, 30, 30], rotulos: ['Na aprovação', 'Em 30 dias', 'Na entrega'], descontoAVista: 5 },
  pvista: { id: 'pvista', nome: 'À vista na aprovação', partes: [100], rotulos: ['Na aprovação'], descontoAVista: 5 },
}

const DIA = 864e5

export const dinheiro = (v: number) =>
  (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

// Datas fixas em America/Sao_Paulo, para o servidor e o navegador mostrarem o mesmo dia.
export const data = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })

export const validoAte = (emitidoEm: string, dias: number) =>
  new Date(new Date(emitidoEm).getTime() + dias * DIA).toISOString()

export const sufixo = (u: Unidade) =>
  ({ mensal: '/mês', anual: '/ano', hora: '/h', percent: '%' } as Partial<Record<Unidade, string>>)[u] ?? ''

export const rotuloPreco = (i: Pick<Item, 'unidade' | 'preco'>) =>
  i.unidade === 'percent'
    ? `+${i.preco}%`
    : i.unidade === 'minimo'
      ? `Sob consulta, mínimo ${dinheiro(i.preco)}`
      : dinheiro(i.preco) + sufixo(i.unidade)

export type Calculo = {
  base: number
  linhasPct: { nome: string; pct: number; valor: number }[]
  desconto: number
  total: number
  mensal: number
  anual: number
  totalAVista: number
}

// selecionados: ids dos opcionais marcados pelo cliente. Itens "sob consulta" nunca entram no total.
export function calcular(itens: Item[], pagamento: Pagamento, descontoPct = 0, selecionados: string[] = []): Calculo {
  const validos = itens.filter((i) => (!i.opcional || selecionados.includes(i.id)) && i.unidade !== 'minimo')
  let base = 0
  let mensal = 0
  let anual = 0
  const pcts: Item[] = []
  for (const i of validos) {
    const t = i.qtd * i.preco
    if (i.unidade === 'mensal') mensal += t
    else if (i.unidade === 'anual') anual += t
    else if (i.unidade === 'percent') pcts.push(i)
    else base += t
  }
  const linhasPct = pcts.map((i) => ({ nome: i.nome, pct: i.preco, valor: (base * i.preco) / 100 }))
  const sub = base + linhasPct.reduce((a, b) => a + b.valor, 0)
  const desconto = (sub * descontoPct) / 100
  const total = Math.max(0, sub - desconto)
  return { base, linhasPct, desconto, total, mensal, anual, totalAVista: total * (1 - pagamento.descontoAVista / 100) }
}
