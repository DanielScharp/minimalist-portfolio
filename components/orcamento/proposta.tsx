import { calcular, data, dinheiro, rotuloPreco, sufixo, validoAte } from '@/lib/orcamentos/regras'
import type { Bloco, Orcamento } from '@/lib/orcamentos/tipos'
import { Aprovacao } from './aprovacao'

const preencher = (s: string, o: Orcamento) => s.replace(/\{cliente\}/g, o.cliente)

function Investimento({ o }: { o: Orcamento }) {
  const c = calcular(o.itens, o.pagamento, o.descontoPct)
  const linhas = o.itens.filter((i) => !i.opcional)
  return (
    <>
      <div className="dtw">
        <table>
          <thead>
            <tr><th>Item</th><th className="r">Qtd.</th><th className="r">Valor</th><th className="r">Total</th></tr>
          </thead>
          <tbody>
            {linhas.map((i) => (
              <tr key={i.id}>
                <td><b>{i.nome}</b>{i.descricao && <small>{i.descricao}</small>}</td>
                <td className="r num">{i.unidade === 'percent' || i.unidade === 'minimo' ? '' : i.qtd}</td>
                <td className="r num">{rotuloPreco(i)}</td>
                <td className="r num">
                  {i.unidade === 'minimo'
                    ? 'Sob consulta'
                    : i.unidade === 'percent'
                      ? dinheiro(c.linhasPct.find((p) => p.nome === i.nome)?.valor ?? 0)
                      : dinheiro(i.qtd * i.preco) + sufixo(i.unidade)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tt">
        {(c.desconto > 0 || c.linhasPct.length > 0) && <div><span>Subtotal</span><span className="num">{dinheiro(c.base)}</span></div>}
        {c.linhasPct.map((p) => <div key={p.nome}><span>{p.nome} (+{p.pct}%)</span><span className="num">{dinheiro(p.valor)}</span></div>)}
        {c.desconto > 0 && <div><span>Desconto ({o.descontoPct}%)</span><span className="num">− {dinheiro(c.desconto)}</span></div>}
        <div className="big"><span>Investimento do projeto</span><b className="num">{dinheiro(c.total)}</b></div>
      </div>
      {(c.mensal > 0 || c.anual > 0) && (
        <div className="rec">
          Recorrente: {c.mensal > 0 && <b className="num">{dinheiro(c.mensal)}/mês</b>}
          {c.mensal > 0 && c.anual > 0 && ' e '}
          {c.anual > 0 && <b className="num">{dinheiro(c.anual)}/ano</b>}, cobrado à parte do investimento do projeto.
        </div>
      )}
    </>
  )
}

function SecaoBloco({ b, o }: { b: Bloco; o: Orcamento }) {
  const validade = data(validoAte(o.emitidoEm, o.validadeDias))
  const h2 = (t: string) => <h2>{preencher(t, o)}</h2>
  switch (b.tipo) {
    case 'capa':
      return (
        <section className="s cov">
          <div className="hd">
            {o.marcaCliente ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="logo-cliente" src={o.marcaCliente.logo} alt={o.marcaCliente.nome} width={o.marcaCliente.logoLargura} height={o.marcaCliente.logoAltura} />
            ) : (
              <span className="logo"><span className="mark">{o.empresa.marca}</span>{o.empresa.nome}</span>
            )}
            <div className="meta">
              {o.marcaCliente && <>Proposta de {o.empresa.nome}<br /></>}
              Orçamento {o.numero}<br />Revisão {o.revisao}<br />Emitido em {data(o.emitidoEm)}
            </div>
          </div>
          <p className="ey">{preencher(b.sobretitulo, o)}</p>
          <h1>
            {o.marcaCliente
              ? b.titulo.split('{cliente}').flatMap((parte, n) => (n ? [<span className="hl" key={n}>{o.cliente}</span>, parte] : [parte]))
              : preencher(b.titulo, o)}
          </h1>
          <p className="sub">{preencher(b.subtitulo, o)}</p>
          <div className="for">
            <div><span>Para</span><b>{o.cliente}</b></div>
            <div><span>Válido até</span><b>{validade}</b></div>
            <div><span>Contato</span><b>{o.empresa.telefone}</b></div>
            <div><span>E-mail</span><b>{o.empresa.email}</b></div>
          </div>
        </section>
      )
    case 'numeros':
      return (
        <section className="s nums">
          {b.itens.map((i) => <div key={i.t}><b>{i.t}</b><span>{i.d}</span></div>)}
        </section>
      )
    case 'estudo':
      return (
        <section className="s estudo">
          <p className="ey">{preencher(b.sobretitulo, o)}</p>
          {h2(b.titulo)}
          <p className="lead">{preencher(b.intro, o)}</p>
          <div className="cards">
            {b.itens.map((i) => <div className="cd" key={i.t}><b>{i.t}</b><p>{i.d}</p></div>)}
          </div>
          {b.fecho && <p className="fecho">{preencher(b.fecho, o)}</p>}
        </section>
      )
    case 'texto':
      return <section className="s">{h2(b.titulo)}<p className="pre">{preencher(b.corpo, o)}</p></section>
    case 'destaques':
      return (
        <section className="s">{h2(b.titulo)}
          <div className="cards">{b.itens.map((i) => <div className="cd" key={i.t}><b>{i.t}</b><p>{i.d}</p></div>)}</div>
        </section>
      )
    case 'etapas':
      return (
        <section className="s">{h2(b.titulo)}
          <ol className="steps">{b.itens.map((i) => <li key={i.t}><div><b>{i.t}</b><p>{i.d}</p></div></li>)}</ol>
        </section>
      )
    case 'inclusos':
    case 'materiais':
      return (
        <section className="s">{h2(b.titulo)}
          <ul className={b.tipo === 'materiais' ? 'ticks boxes' : 'ticks'}>{b.itens.map((i) => <li key={i}>{i}</li>)}</ul>
        </section>
      )
    case 'investimento':
      return <section className="s">{h2(b.titulo)}<Investimento o={o} />{b.nota && <p className="note">{b.nota}</p>}</section>
    case 'opcionais': {
      const ops = o.itens.filter((i) => i.opcional)
      return (
        <section className="s">{h2(b.titulo)}
          {b.intro && <p className="note intro">{b.intro}</p>}
          <div className="cards">
            {ops.map((i) => (
              <div className="cd" key={i.id}>
                <b>{i.nome}</b>
                <p className="num preco">{rotuloPreco(i)}{(i.quantidadeMaxima ?? 1) > 1 ? ' cada, escolha quantas' : i.qtd > 1 ? ` × ${i.qtd}` : ''}</p>
                {i.descricao && <p>{i.descricao}</p>}
              </div>
            ))}
          </div>
        </section>
      )
    }
    case 'condicoes': {
      const c = calcular(o.itens, o.pagamento, o.descontoPct)
      return (
        <section className="s">{h2(b.titulo)}
          <div className="cards mb">
            <div className="cd"><b>Forma de pagamento</b><p>{o.pagamento.nome}</p>
              {o.pagamento.partes.map((pt, n) => <p className="num" key={n}>{o.pagamento.rotulos[n]}: {dinheiro((c.total * pt) / 100)}</p>)}
            </div>
            <div className="cd"><b>À vista com {o.pagamento.descontoAVista}% de desconto</b><p className="num">{dinheiro(c.totalAVista)}</p></div>
            <div className="cd"><b>Validade da proposta</b><p>Até {validade}</p></div>
          </div>
          <ul className="ticks">{b.itens.map((i) => <li key={i}>{i}</li>)}</ul>
        </section>
      )
    }
    case 'portfolio':
      return (
        <section className="s">{h2(b.titulo)}
          <div className="cards pfg">
            {b.itens.map((i) => (
              <div className="cd pf" key={i.url}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.img} alt={i.t} loading="lazy" width={1280} height={720} />
                <b>{i.t}</b><p>{i.d}</p>
                <a href={i.url} target="_blank" rel="noopener noreferrer">Ver projeto</a>
              </div>
            ))}
          </div>
        </section>
      )
    case 'faq':
      return (
        <section className="s faq">{h2(b.titulo)}
          {b.itens.map((i) => <details key={i.t}><summary>{i.t}</summary><p>{i.d}</p></details>)}
        </section>
      )
    case 'aprovacao':
      return (
        <section className="s cta" id="aprovar">{h2(b.titulo)}
          <p>{preencher(b.texto, o)}</p>
          <Aprovacao
            numero={o.numero}
            revisao={o.revisao}
            titulo={o.titulo}
            cliente={o.cliente}
            itens={o.itens}
            pagamento={o.pagamento}
            descontoPct={o.descontoPct}
            whatsapp={o.empresa.whatsapp}
            email={o.empresa.email}
          />
          <div className="ct"><span>{o.empresa.telefone}</span><span>{o.empresa.email}</span><span>{o.empresa.cidade}</span></div>
        </section>
      )
  }
}

export function Proposta({ o }: { o: Orcamento }) {
  return (
    <article className={o.marcaCliente ? `doc tema-${o.marcaCliente.tema}` : 'doc'}>
      {o.blocos.map((b, n) => <SecaoBloco key={n} b={b} o={o} />)}
      <div className="foot">
        <span>{o.empresa.razaoSocial}{o.empresa.documento ? ` · ${o.empresa.documento}` : ''}</span>
        <span>Orçamento {o.numero} · revisão {o.revisao}</span>
      </div>
    </article>
  )
}
