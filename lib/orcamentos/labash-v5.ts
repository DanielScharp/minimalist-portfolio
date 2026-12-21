// Labash, versão 5: parte da versão 4 (labash-v2.ts) com os ajustes pedidos por Daniel em 20/12/2026.
// Valores, prazos, condições e opcionais continuam os mesmos da versão 4.
import { LABASH_V2 } from './labash-v2'
import type { Bloco, Orcamento } from './tipos'

const ITENS = LABASH_V2.itens.map((i) =>
  i.id === 'op-pagina'
    ? {
        ...i,
        descricao:
          'Criação de uma nova página, como uma landing page para um serviço, campanha ou cliente, já inserida no menu ou em um submenu do site, dentro da mesma identidade visual.',
      }
    : i,
)

function ajustar(b: Bloco): Bloco | null {
  switch (b.tipo) {
    case 'capa':
      return { ...b, subtitulo: 'Vocês vestem a marca dos clientes. Agora, é hora de vestir a própria marca com uma presença digital à altura.' }
    case 'numeros':
      return null
    case 'solucao':
      return {
        ...b,
        fecho:
          'As cinco páginas são o ponto de partida que proponho, não um molde fechado. Vocês podem renomear, reorganizar e ajustar o conteúdo de cada uma para que o site fique do jeito que a Labash prefere.',
      }
    case 'etapas':
      return {
        ...b,
        itens: b.itens.map((i) =>
          i.t === 'Desenvolvimento' ? { ...i, d: 'Construo as páginas, já adaptadas para celular, tablet e computador.' } : i,
        ),
      }
    case 'entregaveis':
      return {
        ...b,
        intro: 'Além das páginas, o projeto entrega a base para o site funcionar bem desde a publicação.',
        itens: [
          {
            t: 'Visual criativo e inovador',
            d: 'Layouts criativos e microanimações que dão movimento à navegação e reforçam a personalidade da Labash.',
          },
          ...b.itens,
        ],
      }
    case 'adicionais':
      return {
        ...b,
        grupos: b.grupos.map((g) =>
          g.titulo === 'Expansão do projeto'
            ? {
                ...g,
                nota: 'Precisa de algum serviço que não está nesta lista? É só pedir: vocês recebem um novo orçamento com os itens solicitados.',
              }
            : g,
        ),
      }
    case 'materiais':
      return {
        ...b,
        itens: b.itens.map((i) =>
          i === 'Logotipo em boa resolução'
            ? 'Identidade visual'
            : i === 'Textos sobre a empresa e os serviços'
              ? 'Textos e conteúdos de todo o site'
              : i,
        ),
      }
    default:
      return b
  }
}

export const LABASH_V5: Orcamento = {
  ...LABASH_V2,
  numero: '2026-01',
  revisao: 5,
  ocultarRevisao: true,
  rotuloPainel: 'Orçamento 2026-01 · Labash (versão 5)',
  emitidoEm: '2026-12-21T12:00:00-03:00',
  itens: ITENS,
  rodape: 'Daniel Scharp · Desenvolvimento Web · Orçamento 2026',
  blocos: LABASH_V2.blocos.map(ajustar).filter((b): b is Bloco => b !== null),
}
