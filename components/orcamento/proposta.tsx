import { calcular, data, dinheiro, rotuloPreco, sufixo, validoAte } from '@/lib/orcamentos/regras'
import type { Bloco, Orcamento } from '@/lib/orcamentos/tipos'
import { Aprovacao } from './aprovacao'

const preencher = (s: string, o: Orcamento) =>
  s.replace(/\{cliente\}/g, o.cliente).replace(/\{validade\}/g, data(validoAte(o.emitidoEm, o.validadeDias)))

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
              Orçamento {o.numero}<br />{!o.ocultarRevisao && <>Revisão {o.revisao}<br /></>}Emitido em {data(o.emitidoEm)}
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
    case 'pilares':
      return (
        <section className="s estudo pilares">
          <p className="ey">{b.sobretitulo}</p>
          {h2(b.titulo)}
          <p className="lead">{preencher(b.intro, o)}</p>
          <ol className="pl">
            {b.itens.map((i, n) => (
              <li key={i.t}>
                <span className="pn">{String(n + 1).padStart(2, '0')}</span>
                <h3>{i.t}</h3>
                <p className="obs">{i.d}</p>
                {i.r && <p className="dec"><span>No site</span>{i.r}</p>}
              </li>
            ))}
          </ol>
          {b.fecho && <p className="fecho">{preencher(b.fecho, o)}</p>}
        </section>
      )
    case 'solucao':
      return (
        <section className="s solucao">
          <p className="ey">{b.sobretitulo}</p>
          {h2(b.titulo)}
          <p className="lead">{preencher(b.intro, o)}</p>
          <div className="nav-mock" aria-hidden="true">
            {o.marcaCliente && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={o.marcaCliente.logo} alt="" width={o.marcaCliente.logoLargura} height={o.marcaCliente.logoAltura} />
            )}
            <span className="tabs">{b.paginas.map((p) => <span key={p.nome}>{p.nome}</span>)}</span>
          </div>
          <ol className="pgs">
            {b.paginas.map((p, n) => (
              <li key={p.nome}>
                <span className="pn">{String(n + 1).padStart(2, '0')}</span>
                <div className="pg-cab"><h3>{p.nome}</h3><span className="papel">{p.papel}</span></div>
                <p>{p.texto}</p>
                <ul className="chips">{p.conteudo.map((c) => <li key={c}>{c}</li>)}</ul>
              </li>
            ))}
          </ol>
          {b.fecho && <p className="fecho-sol">{preencher(b.fecho, o)}</p>}
        </section>
      )
    case 'entregaveis':
      return (
        <section className="s entregaveis">
          <p className="ey">{b.sobretitulo}</p>
          {h2(b.titulo)}
          <p className="lead">{preencher(b.intro, o)}</p>
          <dl className="ent">
            {b.itens.map((i) => <div key={i.t}><dt>{i.t}</dt><dd>{i.d}</dd></div>)}
          </dl>
        </section>
      )
    case 'projetos':
      return (
        <section className="s projetos">
          <p className="ey">{b.sobretitulo}</p>
          {h2(b.titulo)}
          <p className="lead">{preencher(b.intro, o)}</p>
          <div className="pj">
            {b.itens.map((i) => (
              <a className="pj-item" key={i.url} href={i.url} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.img} alt={`Página inicial do site ${i.t}`} loading="lazy" width={1280} height={720} />
                <span className="pj-txt"><b>{i.t}</b><span>{i.d}</span><span className="ver">Ver site</span></span>
              </a>
            ))}
          </div>
          {b.mais && <p className="mais"><a href={b.mais.url} target="_blank" rel="noopener noreferrer">{b.mais.texto}</a></p>}
        </section>
      )
    case 'investimentoDestaque': {
      const c = calcular(o.itens, o.pagamento, o.descontoPct)
      const entrada = (c.total * o.pagamento.partes[0]) / 100
      return (
        <section className="s inv">
          <p className="ey">{b.sobretitulo}</p>
          {h2(b.titulo)}
          <div className="inv-box">
            <div className="inv-main">
              <span className="inv-rot">{b.rotulo}</span>
              <b className="num inv-val">{dinheiro(c.total)}</b>
              <p>{b.descricao}</p>
            </div>
            <dl className="inv-pg">
              {o.pagamento.partes.map((pt, n) => (
                <div key={n}><dt>{n === 0 ? `Entrada na aprovação (${pt}%)` : `Saldo na entrega (${pt}%)`}</dt><dd className="num">{dinheiro(n === 0 ? entrada : (c.total * pt) / 100)}</dd></div>
              ))}
              <div><dt>À vista, com {o.pagamento.descontoAVista}% de desconto</dt><dd className="num">{dinheiro(c.totalAVista)}</dd></div>
              <div><dt>Proposta válida até</dt><dd className="num">{validade}</dd></div>
            </dl>
          </div>
          <p className="porque">{preencher(b.porque, o)}</p>
        </section>
      )
    }
    case 'adicionais': {
      const porId = new Map(o.itens.map((i) => [i.id, i]))
      const tipo = (u: string) => (u === 'mensal' ? 'Mensal' : u === 'minimo' ? 'Por pedido' : 'Pontual')
      const preco = (i: (typeof o.itens)[number]) =>
        i.unidade === 'mensal'
          ? <>{dinheiro(i.preco)}<small>/mês</small></>
          : i.unidade === 'minimo'
            ? <>Sob consulta<small>mínimo {dinheiro(i.preco)}</small></>
            : <>{dinheiro(i.preco)}<small>{(i.quantidadeMaxima ?? 1) > 1 ? 'por página' : 'uma vez'}</small></>
      return (
        <section className="s adicionais">
          <p className="ey">{b.sobretitulo}</p>
          {h2(b.titulo)}
          <p className="lead">{preencher(b.intro, o)}</p>
          {b.grupos.map((g) => (
            <div className="grp" key={g.titulo}>
              <div className="grp-cab"><h3>{g.titulo}</h3><span>{g.descricao}</span></div>
              <div className="cards">
                {g.ids.map((id) => {
                  const i = porId.get(id)
                  if (!i) return null
                  const t = tipo(i.unidade)
                  return (
                    <div className={`cd ad ad-${t === 'Mensal' ? 'rec' : 'pont'}`} key={id}>
                      <span className="tag">{t}</span>
                      <b>{i.nome}</b>
                      <p className="num ad-preco">{preco(i)}</p>
                      {i.descricao && <p>{i.descricao}</p>}
                    </div>
                  )
                })}
              </div>
              {g.nota && <p className="grp-nota">{g.nota}</p>}
            </div>
          ))}
          {b.regras && <p className="regras pre">{preencher(b.regras, o)}</p>}
        </section>
      )
    }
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
        <section className={b.sobretitulo ? 's etapas' : 's'}>
          {b.sobretitulo && <p className="ey">{b.sobretitulo}</p>}
          {h2(b.titulo)}
          {b.intro && <p className="lead">{preencher(b.intro, o)}</p>}
          <ol className="steps">
            {b.itens.map((i) => (
              <li key={i.t}>
                <div><b>{i.t}</b><p>{i.d}</p>{i.r && <p className="res-etapa"><span>Resultado</span>{i.r}</p>}</div>
              </li>
            ))}
          </ol>
          {b.nota && <p className="note">{preencher(b.nota, o)}</p>}
        </section>
      )
    case 'inclusos':
    case 'materiais':
      return (
        <section className="s">{h2(b.titulo)}
          {b.tipo === 'materiais' && b.intro && <p className="lead">{preencher(b.intro, o)}</p>}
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
          {b.mostrarPagamento !== false && <div className="cards mb">
            <div className="cd"><b>Forma de pagamento</b><p>{o.pagamento.nome}</p>
              {o.pagamento.partes.map((pt, n) => <p className="num" key={n}>{o.pagamento.rotulos[n]}: {dinheiro((c.total * pt) / 100)}</p>)}
            </div>
            <div className="cd"><b>À vista com {o.pagamento.descontoAVista}% de desconto</b><p className="num">{dinheiro(c.totalAVista)}</p></div>
            <div className="cd"><b>Validade da proposta</b><p>Até {validade}</p></div>
          </div>}
          <ul className="ticks">{b.itens.map((i) => <li key={i}>{preencher(i, o)}</li>)}</ul>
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
        <section className="s faq">
          {b.sobretitulo && <p className="ey">{b.sobretitulo}</p>}
          {h2(b.titulo)}
          {b.itens.map((i) => <details key={i.t}><summary>{i.t}</summary><p>{i.d}</p></details>)}
        </section>
      )
    case 'aprovacao':
      return (
        <section className="s cta" id="aprovar">{h2(b.titulo)}
          <p>{preencher(b.texto, o)}</p>
          <Aprovacao
            numero={o.numero}
            revisao={o.ocultarRevisao ? undefined : o.revisao}
            titulo={o.titulo}
            cliente={o.cliente}
            itens={o.itens}
            pagamento={o.pagamento}
            descontoPct={o.descontoPct}
            whatsapp={o.empresa.whatsapp}
            email={o.empresa.email}
            detalhado={b.detalhado}
            grupos={b.detalhado ? o.blocos.find((x) => x.tipo === 'adicionais')?.grupos : undefined}
          />
          {b.garantias && <ul className="garantias">{b.garantias.map((g) => <li key={g}>{g}</li>)}</ul>}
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
        {o.rodape ? (
          <span>{o.rodape}</span>
        ) : (
          <>
            <span>{o.empresa.razaoSocial}{o.empresa.documento ? ` · ${o.empresa.documento}` : ''}</span>
            <span>Orçamento {o.numero} · revisão {o.revisao}</span>
          </>
        )}
      </div>
    </article>
  )
}
