'use client'

import { useMemo, useState } from 'react'
import { calcular, dinheiro, rotuloPreco, type Item, type Pagamento } from '@/lib/orcamentos/regras'

type Props = {
  numero: string
  revisao: number
  titulo: string
  cliente: string
  itens: Item[]
  pagamento: Pagamento
  descontoPct: number
  whatsapp: string
  email: string
}

// Sem back-end, a aprovação é uma mensagem escrita do cliente (WhatsApp ou e-mail) que cita número, revisão,
// valor e os serviços adicionais marcados. Ela vale como registro do aceite até a plataforma ter o aceite por código.
export function Aprovacao({ numero, revisao, titulo, cliente, itens, pagamento, descontoPct, whatsapp, email }: Props) {
  const opcionais = itens.filter((i) => i.opcional)
  const [marcados, setMarcados] = useState<string[]>([])
  const c = useMemo(() => calcular(itens, pagamento, descontoPct, marcados), [itens, pagamento, descontoPct, marcados])

  const alternar = (id: string) =>
    setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))

  const escolhidos = opcionais.filter((i) => marcados.includes(i.id))
  const entrada = (c.total * pagamento.partes[0]) / 100

  const mensagem = [
    `Olá, Daniel! Aprovo o orçamento ${numero}, revisão ${revisao} (${titulo}), para ${cliente}.`,
    '',
    `Investimento do projeto: ${dinheiro(c.total)}.`,
    `Forma de pagamento: ${pagamento.nome}. Entrada: ${dinheiro(entrada)}.`,
    c.mensal > 0 ? `Serviços mensais: ${dinheiro(c.mensal)}/mês, cobrados à parte.` : null,
    '',
    escolhidos.length
      ? `Serviços adicionais escolhidos:\n${escolhidos.map((i) => `- ${i.nome} (${rotuloPreco(i)})`).join('\n')}`
      : 'Não quero serviços adicionais: só o desenvolvimento do site.',
  ]
    .filter((l) => l !== null)
    .join('\n')

  const linkWhats = `https://wa.me/${whatsapp}?text=${encodeURIComponent(mensagem)}`
  const linkEmail = `mailto:${email}?subject=${encodeURIComponent(`Aprovação do orçamento ${numero}, revisão ${revisao}`)}&body=${encodeURIComponent(mensagem)}`

  return (
    <div className="apv">
      <fieldset>
        <legend>Serviços adicionais (opcional)</legend>
        {opcionais.map((i) => (
          <label key={i.id} className="op">
            <input type="checkbox" checked={marcados.includes(i.id)} onChange={() => alternar(i.id)} />
            <span className="nm">{i.nome}</span>
            <span className="num pr">{rotuloPreco(i)}</span>
          </label>
        ))}
      </fieldset>
      <div className="res" aria-live="polite">
        <div><span>Investimento do projeto</span><b className="num">{dinheiro(c.total)}</b></div>
        <div><span>Entrada ({pagamento.partes[0]}%)</span><b className="num">{dinheiro(entrada)}</b></div>
        {c.mensal > 0 && <div><span>Mensal, à parte</span><b className="num">{dinheiro(c.mensal)}/mês</b></div>}
        <p>
          {escolhidos.length
            ? `Você está aprovando o site com ${escolhidos.length} ${escolhidos.length === 1 ? 'serviço adicional' : 'serviços adicionais'}.`
            : 'Nenhum serviço adicional marcado: a aprovação cobre só o desenvolvimento do site.'}
        </p>
      </div>
      <div className="bts">
        <a className="bt wa" href={linkWhats} target="_blank" rel="noopener noreferrer">Aprovar pelo WhatsApp</a>
        <a className="bt em" href={linkEmail}>Aprovar por e-mail</a>
      </div>
    </div>
  )
}
