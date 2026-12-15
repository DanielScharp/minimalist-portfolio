import type { BlogPost } from "@/lib/portfolio-data"
import { author } from "./author"

export const codeReviewPost: BlogPost = {
  title: "Code review: o que eu observo no código dos outros e como receber críticas",
  category: "Carreira",
  date: "2026-12-15 10:00:00",
  image: "/blog/code-review.svg",
  excerpt: "Code review é uma das práticas que mais melhoram a qualidade de um time, e também uma das que mais geram atrito. Veja o que vale observar em um pull request, como escrever comentários que ajudam em vez de ferir e como receber críticas sem levar para o lado pessoal.",
  tags: ["Code Review", "Pull Request", "Trabalho em equipe", "Carreira", "Boas práticas"],
  slug: "code-review-o-que-observar-e-como-receber-criticas",
  author,
  content: {
    intro: "Code review costuma ser apresentado como uma forma de encontrar bugs, mas esse é só um dos benefícios. Uma boa revisão espalha conhecimento pelo time, mantém o padrão do código consistente, evita que só uma pessoa entenda uma parte do sistema e é um dos melhores mecanismos de aprendizado que existem, para quem revisa e para quem é revisado. Também é um momento delicado: estamos avaliando o trabalho de outra pessoa. Neste post eu compartilho o que procuro quando reviso um pull request, como escrevo os comentários e como lido com o outro lado, quando o código revisado é o meu.",
    sections: [
      {
        id: "objetivo",
        title: "1. O objetivo da revisão",
        content: [
          "O guia de engenharia do Google resume bem o critério: um pull request deve ser aprovado quando melhora a saúde geral do código, mesmo que não esteja perfeito. Buscar perfeição trava o time; aceitar qualquer coisa deteriora o sistema aos poucos. O equilíbrio é melhoria contínua.",
          "Isso muda a postura do revisor. A pergunta não é \"eu teria escrito assim?\", e sim \"isso deixa a base de código melhor, e existe algo aqui que vai causar problema?\". Preferências pessoais de estilo que não estão no guia do time não deveriam bloquear um merge.",
        ],
      },
      {
        id: "o-que-observo",
        title: "2. O que eu observo, em ordem de importância",
        content: [
          "Design e propósito: a mudança resolve o problema certo? Está no lugar certo da arquitetura? Uma regra de negócio no controller ou uma consulta ao banco no componente de UI é mais importante do que qualquer nome de variável.",
          "Corretude: casos de borda, nulos, listas vazias, concorrência, tratamento de erros, transações. Leio os testes primeiro, porque eles dizem o que o autor achou que o código deveria fazer.",
          "Segurança: entrada do usuário validada, consultas parametrizadas, autorização verificada no servidor, nenhum segredo commitado, dados sensíveis fora dos logs.",
          "Legibilidade e manutenção: nomes, tamanho das funções, duplicação, complexidade desnecessária. Se eu precisei ler três vezes para entender, a próxima pessoa também vai precisar.",
          "Testes: existem, testam comportamento e não implementação, e falhariam se o código estivesse errado?",
          "Estilo e formatação ficam por último, e idealmente nem chegam à revisão humana: linters e formatadores automáticos no CI resolvem isso sem discussão.",
        ],
        callout: {
          type: "tip",
          title: "Automatize o óbvio",
          text: "Cada comentário sobre espaço, ponto e vírgula ou ordem de imports é tempo de revisão humana desperdiçado. Configure dotnet format, ESLint e Prettier no pipeline e deixe a máquina cuidar disso.",
        },
      },
      {
        id: "escrevendo-comentarios",
        title: "3. Como escrever comentários que ajudam",
        content: [
          "Comente o código, nunca a pessoa. \"Esta função faz consulta dentro do loop\" é sobre código; \"você não pensou em performance\" é sobre a pessoa. A diferença parece pequena, mas muda completamente como a mensagem é recebida.",
          "Explique o porquê e, quando possível, sugira um caminho. Um comentário que só diz \"isso está errado\" obriga o autor a adivinhar o que você pensou.",
          "Deixe claro o peso de cada comentário. Uso o formato Conventional Comments, que adiciona um rótulo no início: issue para problemas que bloqueiam, suggestion para melhorias, nitpick para detalhes opcionais, question para dúvidas genuínas e praise para elogiar o que ficou bom. Elogio não é enfeite: reforça boas práticas e torna o resto da revisão mais fácil de receber.",
        ],
        codeBlock: {
          language: "markdown",
          filename: "comentarios-de-review.md",
          code: `issue (blocking): essa consulta roda dentro do foreach, então um pedido
com 50 itens faz 50 idas ao banco. Que tal buscar todos os produtos
de uma vez com Where(p => ids.Contains(p.Id)) antes do loop?

suggestion (non-blocking): o nome "data" ficou genérico. Algo como
"pedidosPendentes" deixaria a intenção mais clara.

question: esse timeout de 120s é intencional? Fiquei na dúvida se
algum cliente específico precisa disso.

nitpick: dá para usar o operador ?? aqui e economizar o if.

praise: gostei muito de como os testes cobrem os casos de pedido
vazio e de cliente bloqueado. Ficou bem fácil entender a regra.`,
        },
      },
      {
        id: "pull-requests-pequenos",
        title: "4. Facilitando a vida de quem revisa",
        content: [
          "A qualidade da revisão cai drasticamente com o tamanho do pull request. Um PR de 50 linhas recebe comentários cuidadosos; um de 2.000 linhas recebe um \"LGTM\". Quebre mudanças grandes em PRs menores e independentes, separando refatorações de mudanças de comportamento.",
          "Escreva uma descrição útil: o que mudou, por que mudou, como testar e onde o revisor deve prestar mais atenção. Prints ou vídeos curtos ajudam muito em mudanças de interface.",
          "Revise o próprio PR antes de pedir revisão. É impressionante a quantidade de console.log esquecido, arquivo sem querer e TODO pendente que a gente encontra lendo o diff com outros olhos.",
        ],
      },
      {
        id: "recebendo-criticas",
        title: "5. Como receber críticas",
        content: [
          "O comentário é sobre o código, não sobre você. Mesmo quando a mensagem vem mal escrita, vale assumir boa intenção: quase sempre a pessoa está tentando proteger o sistema, não atacar quem escreveu.",
          "Responda a todos os comentários, mesmo que seja com um \"feito\". Se discordar, explique seu raciocínio com argumentos técnicos e esteja aberto a mudar de ideia. Se a discussão passar de duas ou três trocas de mensagens, chame para uma conversa rápida; texto é péssimo para resolver divergências.",
          "Trate cada revisão como aprendizado. Os comentários que mais me fizeram crescer foram justamente os que, na hora, eu não queria ouvir.",
        ],
        callout: {
          type: "info",
          title: "Para recrutadores e entrevistas",
          text: "Perguntas como \"conte de uma vez em que você discordou de um colega\" ou \"como você lida com feedback\" são comuns em entrevistas comportamentais. Code review é um ótimo cenário para respostas concretas, porque envolve comunicação, humildade técnica e colaboração.",
        },
      },
      {
        id: "velocidade",
        title: "6. Velocidade também é qualidade",
        content: [
          "Um PR parado por dias gera troca de contexto, conflitos de merge e frustração. Uma prática saudável é tratar pedidos de revisão como prioridade alta: responder no mesmo dia, mesmo que seja só uma primeira passada.",
          "Se você não tem tempo para uma revisão completa, diga isso e indique quando vai conseguir, ou sugira outra pessoa. Silêncio é o pior feedback possível.",
        ],
      },
    ],
    conclusion: "Code review bem feito é uma conversa técnica entre colegas com o mesmo objetivo: um sistema melhor. Como revisor, foque no que importa (design, corretude, segurança, testes), automatize o resto, escreva comentários claros sobre o código e deixe explícito o que é bloqueante. Como autor, mande PRs pequenos e bem descritos, revise antes de pedir revisão e receba críticas como oportunidade de aprender. Times que fazem isso bem entregam mais rápido e com menos bugs, e todo mundo cresce junto.",
    references: [
      {
        title: "Google Engineering Practices: Code Review Developer Guide",
        source: "Google",
        url: "https://google.github.io/eng-practices/review/",
      },
      {
        title: "How to write code review comments",
        source: "Google",
        url: "https://google.github.io/eng-practices/review/reviewer/comments.html",
      },
      {
        title: "Small CLs",
        source: "Google",
        url: "https://google.github.io/eng-practices/review/developer/small-cls.html",
      },
      {
        title: "Conventional Comments",
        source: "conventionalcomments.org",
        url: "https://conventionalcomments.org/",
      },
      {
        title: "About pull request reviews",
        source: "GitHub Docs",
        url: "https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews",
      },
      {
        title: "Revisão de código é mais do que revisar código?",
        source: "Alura",
        url: "https://www.alura.com.br/artigos/revisao-de-codigo-e-mais-do-que-revisar-codigo",
      },
      {
        title: "9 lições que aprendi contribuindo para projetos de código aberto",
        source: "balta.io",
        url: "https://balta.io/articles/9-licoes-que-aprendi-contribuindo-para-projetos-de-codigo-aberto",
      },
    ],
  },
}
