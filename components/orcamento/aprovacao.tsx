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
  // id do opcional marcado -> quantidade escolhida
  const [marcados, setMarcados] = useState<Record<string, number>>({})

  const itensEscolhidos = useMemo(
    () => itens.map((i) => (i.opcional && marcados[i.id] ? { ...i, qtd: marcados[i.id] } : i)),
    [itens, marcados],
  )
  const c = useMemo(
    () => calcular(itensEscolhidos, pagamento, descontoPct, Object.keys(marcados)),
    [itensEscolhidos, pagamento, descontoPct, marcados],
  )

  const alternar = (i: Item) =>
    setMarcados((m) => {
      const novo = { ...m }
      if (novo[i.id]) delete novo[i.id]
      else novo[i.id] = 1
      return novo
    })

  const mudarQtd = (i: Item, delta: number) =>
    setMarcados((m) => {
      const atual = m[i.id] ?? 0
      const qtd = Math.min(i.quantidadeMaxima ?? 1, Math.max(0, atual + delta))
      const novo = { ...m }
      if (qtd === 0) delete novo[i.id]
      else novo[i.id] = qtd
      return novo
    })

  const escolhidos = itensEscolhidos.filter((i) => i.opcional && marcados[i.id])
  const entrada = (c.total * pagamento.partes[0]) / 100
  const descreve = (i: Item) =>
    i.quantidadeMaxima && i.unidade !== 'minimo'
      ? `${i.nome} × ${i.qtd} (${rotuloPreco(i)} cada, total ${dinheiro(i.qtd * i.preco)})`
      : `${i.nome} (${rotuloPreco(i)})`

  const mensagem = [
    `Olá, Daniel! Aprovo o orçamento ${numero}, revisão ${revisao} (${titulo}), para ${cliente}.`,
    '',
    `Investimento do projeto: ${dinheiro(c.total)}.`,
    `Forma de pagamento: ${pagamento.nome}. Entrada: ${dinheiro(entrada)}.`,
    c.mensal > 0 ? `Serviços mensais: ${dinheiro(c.mensal)}/mês, cobrados à parte.` : null,
    '',
    escolhidos.length
      ? `Serviços adicionais escolhidos:\n${escolhidos.map((i) => `- ${descreve(i)}`).join('\n')}`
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
        {opcionais.map((i) => {
          const qtd = marcados[i.id] ?? 0
          const comQtd = (i.quantidadeMaxima ?? 1) > 1
          return (
            <div key={i.id} className={comQtd ? 'op-linha com-qtd' : 'op-linha'}>
              <label className="op">
                <input type="checkbox" checked={qtd > 0} onChange={() => alternar(i)} />
                <span className="nm">{i.nome}</span>
                <span className="num pr">
                  {rotuloPreco(i)}
                  {comQtd && ' cada'}
                </span>
              </label>
              {comQtd && (
                <div className="qtd" role="group" aria-label={`Quantidade de ${i.nome}`}>
                  <button type="button" onClick={() => mudarQtd(i, -1)} disabled={qtd === 0} aria-label="Diminuir">−</button>
                  <output aria-live="polite">{qtd}</output>
                  <button type="button" onClick={() => mudarQtd(i, 1)} disabled={qtd >= (i.quantidadeMaxima ?? 1)} aria-label="Aumentar">+</button>
                  <span className="sub">{qtd > 0 ? `= ${dinheiro(qtd * i.preco)}` : 'Escolha quantas'}</span>
                </div>
              )}
            </div>
          )
        })}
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
