'use client'

import { useMemo, useState } from 'react'
import { calcular, dinheiro, rotuloPreco, type Item, type Pagamento } from '@/lib/orcamentos/regras'
import type { GrupoAdicionais } from '@/lib/orcamentos/tipos'

type Props = {
  numero: string
  revisao?: number
  titulo: string
  cliente: string
  itens: Item[]
  pagamento: Pagamento
  descontoPct: number
  whatsapp: string
  email: string
  // detalhado: resumo separa projeto, adicionais pontuais e mensalidades; grupos organiza os seletores.
  detalhado?: boolean
  grupos?: GrupoAdicionais[]
}

// Sem back-end, a aprovação é uma mensagem escrita do cliente (WhatsApp ou e-mail) que cita número, revisão,
// valor e os serviços adicionais marcados. Ela vale como registro do aceite até a plataforma ter o aceite por código.
export function Aprovacao({ numero, revisao, titulo, cliente, itens, pagamento, descontoPct, whatsapp, email, detalhado, grupos }: Props) {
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
  const base = useMemo(() => calcular(itens, pagamento, descontoPct), [itens, pagamento, descontoPct])
  const pontuais = escolhidos.filter((i) => i.unidade !== 'mensal' && i.unidade !== 'minimo' && i.unidade !== 'anual')
  const mensais = escolhidos.filter((i) => i.unidade === 'mensal')
  const porPedido = escolhidos.filter((i) => i.unidade === 'minimo')
  const valorPontuais = c.total - base.total
  const entrada = (c.total * pagamento.partes[0]) / 100
  const descreve = (i: Item) =>
    i.quantidadeMaxima && i.unidade !== 'minimo'
      ? `${i.nome} × ${i.qtd} (${rotuloPreco(i)} cada, total ${dinheiro(i.qtd * i.preco)})`
      : `${i.nome} (${rotuloPreco(i)})`

  const referencia = revisao ? `${numero}, revisão ${revisao}` : numero

  const mensagemDetalhada = [
    `Olá, Daniel! Aprovo o orçamento ${referencia} (${titulo}), para ${cliente}.`,
    '',
    `Desenvolvimento do site: ${dinheiro(base.total)}.`,
    pontuais.length ? `Serviços pontuais: ${pontuais.map(descreve).join('; ')}. Subtotal: ${dinheiro(valorPontuais)}.` : null,
    `Total do projeto: ${dinheiro(c.total)}.`,
    `Forma de pagamento: ${pagamento.nome}. Entrada: ${dinheiro(entrada)}. Saldo na entrega: ${dinheiro(c.total - entrada)}.`,
    mensais.length ? `Mensalidades, cobradas à parte: ${mensais.map(descreve).join('; ')}. Total: ${dinheiro(c.mensal)}/mês.` : null,
    porPedido.length ? `Por pedido, sob consulta: ${porPedido.map((i) => `${i.nome} (${rotuloPreco(i)})`).join('; ')}.` : null,
    escolhidos.length ? null : 'Não quero serviços complementares: só o desenvolvimento do site.',
  ]
    .filter((l) => l !== null)
    .join('\n')

  const mensagemSimples = [
    `Olá, Daniel! Aprovo o orçamento ${referencia} (${titulo}), para ${cliente}.`,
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

  const mensagem = detalhado ? mensagemDetalhada : mensagemSimples

  const linkWhats = `https://wa.me/${whatsapp}?text=${encodeURIComponent(mensagem)}`
  const linkEmail = `mailto:${email}?subject=${encodeURIComponent(`Aprovação do orçamento ${referencia}`)}&body=${encodeURIComponent(mensagem)}`

  return (
    <div className={detalhado ? 'apv det' : 'apv'}>
      {(detalhado && grupos?.length
        ? grupos.map((g) => ({ titulo: g.titulo, lista: g.ids.map((id) => opcionais.find((i) => i.id === id)).filter((i): i is Item => !!i) }))
        : [{ titulo: 'Serviços adicionais (opcional)', lista: opcionais }]
      ).map((grupo, gi) => (
      <fieldset key={grupo.titulo} className={gi > 0 ? 'mais' : undefined}>
        <legend>{grupo.titulo}</legend>
        {grupo.lista.map((i) => {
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
      ))}
      {detalhado ? (
        <div className="res res-det" aria-live="polite">
          <h3>Resumo da sua escolha</h3>
          <div><span>Desenvolvimento do site</span><b className="num">{dinheiro(base.total)}</b></div>
          {pontuais.length > 0 && <div><span>Serviços pontuais</span><b className="num">+ {dinheiro(valorPontuais)}</b></div>}
          <div className="tot"><span>Total do projeto</span><b className="num">{dinheiro(c.total)}</b></div>
          <div><span>Entrada na aprovação ({pagamento.partes[0]}%)</span><b className="num">{dinheiro(entrada)}</b></div>
          <div><span>Saldo na entrega</span><b className="num">{dinheiro(c.total - entrada)}</b></div>
          <div className="sep"><span>Mensalidades, à parte</span><b className="num">{c.mensal > 0 ? `${dinheiro(c.mensal)}/mês` : 'Nenhuma'}</b></div>
          {porPedido.length > 0 && <div><span>Melhorias avulsas</span><b className="num">Sob consulta</b></div>}
          <p>
            {!escolhidos.length
              ? 'Nenhum serviço complementar marcado: a aprovação cobre só o desenvolvimento do site.'
              : mensais.length
                ? 'As mensalidades são cobradas à parte e não entram no total do projeto.'
                : 'Os serviços pontuais entram no total do projeto, com a mesma forma de pagamento.'}
          </p>
        </div>
      ) : (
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
      )}
      <div className="bts">
        <a className="bt wa" href={linkWhats} target="_blank" rel="noopener noreferrer">Aprovar pelo WhatsApp</a>
        <a className="bt em" href={linkEmail}>Aprovar por e-mail</a>
      </div>
    </div>
  )
}
