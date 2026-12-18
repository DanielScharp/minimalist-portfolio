import { cleanCodePost } from "./blog-posts/clean-code"
import { solidPost } from "./blog-posts/solid"
import { monolitoMicrosservicosPost } from "./blog-posts/monolito-ou-microsservicos"
import { comunicacaoMicrosservicosPost } from "./blog-posts/comunicacao-microsservicos"
import { iaNoDiaADiaPost } from "./blog-posts/ia-no-dia-a-dia"
import { integrandoLlmPost } from "./blog-posts/integrando-llm"
import { testesAutomatizadosPost } from "./blog-posts/testes-automatizados"
import { arquiteturaLimpaDddPost } from "./blog-posts/arquitetura-limpa-ddd"
import { codeReviewPost } from "./blog-posts/code-review"
import { doCommitAProducaoPost } from "./blog-posts/do-commit-a-producao"

export const profileData = {
  name: "Daniel Scharp",
  title: "Desenvolvedor Full-Stack",
  avatar: "https://www.github.com/Danielscharp.png",
  email: "contato@danielscharp.com.br",
  phone: "+55 (11) 9 8188-9118",
  birthday: "24 Anos",
  location: "Barra funda, SP",
  social: {
    github: "https://github.com/DanielScharp/",
    instagram: "https://www.instagram.com/danielscharp/",
    linkedin: "https://www.linkedin.com/in/daniel-scharp/",
  },
}

export const aboutData = {
  description: [
    "Sou Daniel Scharp, programador e Desenvolvedor Full-Stack em São Paulo, especializado na criação de sites, sistemas web e APIs. Gosto de transformar problemas complexos em aplicações simples, bonitas e intuitivas.",
    "Meu trabalho é construir seu site ou aplicativo de forma que seja funcional e fácil de usar, mas ao mesmo tempo atraente. Além disso, adiciono um toque pessoal ao seu produto e garanto que ele seja visualmente impactante e fácil de utilizar. Meu objetivo é transmitir sua mensagem e identidade da maneira mais criativa possível. Já trabalhei com várias tecnologias, incluindo React, TypeScript, .NET Core, SQL e plataformas modernas de nuvem.",
  ],
  services: [
    {
      icon: "Code",
      title: "Desenvolvedor Frontend",
      description: "Construindo aplicações web modernas e responsivas com React, Next.js e TypeScript.",
    },
    {
      icon: "Zap",
      title: "Desenvolvedor Backend",
      description: "Criando APIs robustas e soluções no lado do servidor com C# e frameworks modernos.",
    }
    // ,
    // {
    //   icon: "Smartphone",
    //   title: "Desenvolvedor Mobile",
    //   description: "Desenvolvimento profissional de aplicativos móveis com React Native e ferramentas modernas.",
    // },
    // {
    //   icon: "PenTool",
    //   title: "UI/UX Design",
    //   description: "Criando interfaces de usuário intuitivas e bonitas que melhoram a experiência do usuário.",
    // },
  ],
  hardSkills: {
    languages: [
      { name: "JavaScript", icon: "javascript" },
      { name: "TypeScript", icon: "typescript" },
      { name: "C#", icon: "c#" },
      { name: "SQL", icon: "database" },
      { name: "HTML", icon: "html" },
      { name: "CSS", icon: "css" },
    ],
    frameworks: [
      { name: "React" },
      { name: "Next.js" },
      { name: "Node.js" },
      { name: "Tailwind CSS" },
      { name: "Bootstrap" },
      { name: "React Native" },
      { name: ".NET" },
      { name: ".NET Core" },
    ],
    tools: [
      { name: "Git" },
      { name: "Docker" },
      { name: "AWS" },
      { name: "Figma" },
      { name: "Linux" },
    ],
  },
  clients: [
    // { name: "TechCorp", logo: "/tech-company-logo.jpg" },
    // { name: "StartupHub", logo: "/startup-logo.png" },
    // { name: "DesignStudio", logo: "/design-agency-logo.png" },
    // { name: "CodeLabs", logo: "/software-company-logo.png" },
    // { name: "WebSolutions", logo: "/web-agency-logo.jpg" },
    // { name: "AppMakers", logo: "/app-development-logo.jpg" },
  ],
}

export const resumeData = {
  education: [
    {
      title: "Informática Básica, Web Design e Design Gráfico – Microlins",
      period: "Concluído em 2017",
      description: "Formação abrangendo fundamentos de informática, criação visual, web design e ferramentas digitais.",
    },
    {
      title: "Montagem e Manutenção de Computadores – Senac",
      period: "Concluído em 2020",
      description: "Curso técnico voltado para montagem, diagnóstico e manutenção de hardware.",
    },
    {
      title: "Lógica de Programação – Senai",
      period: "Concluído em 2020 (14 horas)",
      description: "Curso focado na estruturação do pensamento lógico aplicado à programação.",
    },
    {
      title: "Programação de Computadores – Cruzeiro do Sul Virtual",
      period: "Concluído em 2020 (40 horas)",
      description: "Curso introdutório cobrindo conceitos gerais de programação e desenvolvimento.",
    },
    {
      title: "DoWhile 2020 – Rocketseat",
      period: "Participação em 2020",
      description: "Evento com palestras e workshops sobre tecnologia, mercado e ferramentas modernas de desenvolvimento.",
    },
    {
      title: "Introdução ao Git e GitHub – Digital Innovation One",
      period: "Concluído em 2021",
      description: "Curso introdutório cobrindo versionamento de código, repositórios e fluxo de colaboração.",
    },
    {
      title: "HTML Básico – Fundação Bradesco",
      period: "Concluído em 2021",
      description: "Curso de fundamentos HTML para construção de páginas web.",
    },
    {
      title: "Desenvolvimento Web – Udemy",
      period: "Concluído em 2021",
      description: "Curso prático abordando HTML, CSS, JavaScript e conceitos essenciais do desenvolvimento web.",
    },
    {
      title: "Análise e Desenvolvimento de Sistemas – Cruzeiro do Sul",
      period: "Concluído em 2022",
      description: "Formação superior focada no desenvolvimento de software, engenharia de sistemas e fundamentos da computação.",
    },
  ],

  experience: [
    {
      title: "Programador Pleno – Freitas Leiloeiro Oficial",
      period: "Jul 2026 — Presente",
      description:
        "Atuação com maior autonomia no desenvolvimento e manutenção de sistemas corporativos, participando da definição de soluções técnicas e da evolução da arquitetura das aplicações. Responsável por conduzir melhorias em sistemas internos, apoiar decisões de implementação e colaborar com a equipe na adoção de boas práticas de desenvolvimento, versionamento e qualidade de código. Participação estratégica na modernização de sistemas legados para tecnologias mais atuais, além da análise e resolução de problemas complexos, garantindo estabilidade, desempenho e confiabilidade das aplicações utilizadas pela operação da empresa.",
    },
    {
      title: "Programador Júnior – Freitas Leiloeiro Oficial",
      period: "Dez 2022 — Jun 2026",
      description:
        "Atuação no suporte e manutenção de sistemas internos, realizando correções de bugs, implementação de melhorias e atendimento às demandas dos usuários. Participação em projetos de migração de aplicações legadas para tecnologias modernas, contribuindo no desenvolvimento de novas funcionalidades sob orientação da equipe. Colaboração no desenvolvimento de sistemas web, integração com banco de dados e execução de testes e validações, adquirindo experiência em boas práticas de programação, manutenção incremental e trabalho em equipe.",
    },
    {
      title: "Desenvolvedor Full-Stack – Projetos Pessoais",
      period: "2020 — Presente",
      description:
        "Desenvolvimento de aplicações web completas utilizando .NET Core, C#, SQL, JavaScript, ReactJS e outras tecnologias do ecossistema web. Criação de APIs REST, sistemas administrativos, integrações com banco de dados e interfaces responsivas, com foco em arquitetura limpa, organização de código, desempenho e experiência do usuário. Entre os projetos desenvolvidos, destaca-se o e-commerce FreedomStore, envolvendo desde a modelagem da aplicação até a implementação das funcionalidades de front-end e back-end.",
    }
  ]
};



export const portfolioData = {
  categories: ["all", "SinglePage", "E-Commerce"],
  projects: [
    {
      title: "E-Commerce Platform",
      category: "E-Commerce",
      image: "/ajoveste.danielscharp.com.br.png",
      description: "E-commerce solução com integração de pagamento",
      tech: ["Next.js", "Typescript", "Tailwindcss", "Stripe"],
      liveUrl: "https://ajo-veste.danielscharp.com.br/",
      githubUrl: "https://github.com/DanielScharp/AjoVeste",
    },
    {
      title: "DigitalBoost",
      category: "SinglePage",
      image: "/digitalBoost.png",
      description: "Página simples de apresentação de serviços digitais",
      tech: ["React", "Firebase", "TypeScript"],
      liveUrl: "https://lightslategrey-spider-448221.hostingersite.com/",
    },
    {
      title: "Bocado Burger",
      category: "SinglePage",
      image: "/bocado.danielscharp.com.br.png",
      description: "Landing page de hamburgueria artesanal com cardápio interativo, carrinho e reservas via WhatsApp",
      tech: ["React", "Vite", "CSS"],
      liveUrl: "https://bocado.danielscharp.com.br/",
    },
    {
      title: "Dom Navalha Barbearia",
      category: "SinglePage",
      image: "/barbearia.danielscharp.com.br.png?v=2",
      description: "Landing page de barbearia com catálogo de estilos interativo, tabela de preços e agendamento via WhatsApp",
      tech: ["React", "Vite", "SSG"],
      liveUrl: "https://barbearia.danielscharp.com.br/",
    },
    {
      title: "Sites & Sistemas Web",
      category: "SinglePage",
      image: "/design.danielscharp.com.br.png",
      description: "Site institucional de desenvolvimento web com tipografia editorial, efeito de lente interativo e navegação por seções",
      tech: ["HTML", "CSS", "JavaScript"],
      liveUrl: "https://design.danielscharp.com.br/",
      githubUrl: "https://github.com/DanielScharp/InnovativeDesignWeb",
    },
    {
      title: "Blokasa Pisos Intertravados",
      category: "SinglePage",
      image: "/blokasa.danielscharp.com.br.png",
      description: "Site de fábrica de pisos intertravados com catálogo de produtos, fichas técnicas, portfólio de obras e formulário de orçamento",
      tech: ["React", "TypeScript", "Vite", "React Router"],
      liveUrl: "https://blokasa.danielscharp.com.br/",
      githubUrl: "https://github.com/DanielScharp/blokasa",
    },
    {
      title: "Velluto Cucina Italiana",
      category: "SinglePage",
      image: "/velluto.danielscharp.com.br.png",
      description: "Landing page de restaurante italiano com pratos assinatura em abas, cardápio interativo, depoimentos e reserva via WhatsApp",
      tech: ["React", "Vite", "SSG"],
      liveUrl: "https://velluto.danielscharp.com.br/",
    },
    {
      title: "Trama Agência de Moda",
      category: "SinglePage",
      image: "/trama.danielscharp.com.br.png",
      description: "Site de agência de modelos com campanhas, serviços, FAQ em acordeão, formulários de inscrição e briefing e horários de casting",
      tech: ["React", "Vite", "SSG"],
      liveUrl: "https://trama.danielscharp.com.br/",
    }
  ] as {
    title: string
    category: string
    image: string
    description: string
    tech: string[]
    liveUrl: string
    githubUrl?: string
  }[],
}

export interface BlogPost {
  title: string
  category: string
  date: string
  image: string
  excerpt: string
  tags: string[]
  slug: string
  author?: {
    name: string
    role: string
    avatar: string
  }
  content: {
    intro: string
    sections: {
      id: string
      title: string
      content: string[]
      codeBlock?: {
        language: string
        filename?: string
        code: string
      }
      callout?: {
        type: 'info' | 'tip' | 'warning'
        title: string
        text: string
      }
    }[]
    conclusion: string
    references?: {
      title: string
      source: string
      url: string
    }[]
  }
}

export const blogData: { posts: BlogPost[] } = {
  posts: ([
    // Posts mais longos ficam em lib/blog-posts/ (um arquivo por post).
    // A lista é ordenada por data no final; temas mais avançados têm datas mais recentes.
    doCommitAProducaoPost,
    integrandoLlmPost,
    iaNoDiaADiaPost,
    comunicacaoMicrosservicosPost,
    monolitoMicrosservicosPost,
    arquiteturaLimpaDddPost,
    codeReviewPost,
    testesAutomatizadosPost,
    solidPost,
    cleanCodePost,
    {
      title: "var, let e const: escopo, tipagem e por que a palavra certa importa (JavaScript vs C#)",
      category: "Fundamentos",
      date: "2022-04-12 09:00:00",
      image: "/blog/var-let-const.svg",
      excerpt: "Entenda de vez a diferença entre var, let e const no JavaScript, o que significa uma linguagem ser fortemente ou fracamente tipada, estática ou dinâmica, e como tudo isso muda quando você vai para o C#.",
      tags: ["JavaScript", "C#", "TypeScript", "Fundamentos", "Boas práticas"],
      slug: "var-let-const-tipagem-javascript-csharp",
      author: {
        name: "Daniel Scharp",
        role: "Full-Stack Developer",
        avatar: "https://www.github.com/Danielscharp.png",
      },
      content: {
        intro: "Declarar uma variável parece a coisa mais simples do mundo, mas a palavra que você escolhe diz muito sobre o seu código. Em JavaScript, `var`, `let` e `const` têm regras diferentes de escopo, hoisting e reatribuição. Em C#, a mesma palavra `var` significa outra coisa, e `const` convive com `readonly`. Para entender essas diferenças de verdade, primeiro precisamos falar sobre tipagem: o que é uma linguagem forte, fraca, estática ou dinâmica.",
        sections: [
          {
            id: "tipagem-forte-fraca-estatica-dinamica",
            title: "1. Tipagem forte, fraca, estática e dinâmica",
            content: [
              "São dois eixos independentes, e muita gente mistura os dois. O primeiro é quando o tipo é verificado. Na tipagem estática, o compilador conhece o tipo de cada variável antes do programa rodar e recusa código inconsistente (C#, Java, TypeScript). Na tipagem dinâmica, o tipo pertence ao valor e só é conferido em tempo de execução, então a mesma variável pode guardar um número agora e um texto depois (JavaScript, Python, Ruby).",
              "O segundo eixo é o quanto a linguagem tolera misturar tipos. Uma linguagem fortemente tipada recusa operações entre tipos incompatíveis ou exige conversão explícita. Uma linguagem fracamente tipada faz conversões implícitas (coerção) para tentar fazer a operação funcionar, mesmo quando o resultado é surpreendente.",
              "Python, por exemplo, é dinâmico mas forte: `\"5\" + 1` gera um erro. JavaScript é dinâmico e fraco: a mesma expressão vira a string `\"51\"`. C# é estático e forte: o código nem compila."
            ],
            codeBlock: {
              language: "javascript",
              filename: "coercao.js",
              code: `// JavaScript: dinâmico e fracamente tipado
let valor = 10        // number
valor = "dez"         // agora é string, sem reclamação

console.log("5" + 1)  // "51"  (number vira string)
console.log("5" - 1)  // 4     (string vira number)
console.log([] + {})  // "[object Object]"
console.log(0 == "")  // true  (coerção no ==)
console.log(0 === "") // false (=== compara tipo e valor)`
            },
            callout: {
              type: "info",
              title: "Resumo rápido",
              text: "JavaScript: tipagem dinâmica e fraca. C#: tipagem estática e forte. TypeScript adiciona checagem estática ao JavaScript em tempo de desenvolvimento, mas depois de compilado o código continua sendo JavaScript dinâmico."
            }
          },
          {
            id: "var-javascript",
            title: "2. var no JavaScript: escopo de função e hoisting",
            content: [
              "`var` foi a única forma de declarar variáveis até o ES2015. Ela tem escopo de função, e não de bloco: uma `var` declarada dentro de um `if` ou de um `for` continua visível no resto da função.",
              "Além disso, declarações com `var` sofrem hoisting: o motor do JavaScript \"eleva\" a declaração para o topo da função e inicializa a variável com `undefined`. Por isso é possível usá-la antes da linha em que foi declarada, sem erro, só com um valor inesperado.",
              "Também é permitido redeclarar a mesma `var` várias vezes no mesmo escopo, o que facilita sobrescrever um valor por acidente. E uma `var` declarada no topo de um script vira propriedade do objeto global (`window` no navegador)."
            ],
            codeBlock: {
              language: "javascript",
              filename: "var-armadilhas.js",
              code: `console.log(total) // undefined (hoisting), e não um erro
var total = 100

if (true) {
  var mensagem = "vazou do bloco"
}
console.log(mensagem) // "vazou do bloco"

var total = 0 // redeclaração permitida, sem aviso

// O clássico bug do loop
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0)
}
// imprime 3, 3, 3: todas as funções compartilham o mesmo i`
            },
            callout: {
              type: "warning",
              title: "Código legado",
              text: "Você ainda vai encontrar `var` em projetos antigos e em respostas antigas do Stack Overflow. Entender como ela funciona é essencial para dar manutenção, mas evite usá-la em código novo."
            }
          },
          {
            id: "let-const-javascript",
            title: "3. let e const: escopo de bloco e a Temporal Dead Zone",
            content: [
              "`let` e `const` chegaram no ES2015 para corrigir esses problemas. As duas têm escopo de bloco: só existem dentro das chaves onde foram declaradas. No loop acima, trocar `var` por `let` cria um `i` novo a cada iteração, e o código passa a imprimir 0, 1, 2.",
              "Elas também sofrem hoisting, mas não são inicializadas. Entre o início do bloco e a linha da declaração existe a Temporal Dead Zone (TDZ): acessar a variável nesse intervalo lança um `ReferenceError`. Isso é bom, porque o erro aparece na hora, em vez de um `undefined` silencioso.",
              "A diferença entre as duas é a reatribuição. `let` pode receber um novo valor; `const` não. Mas atenção: `const` impede reatribuir a variável, não alterar o objeto que ela aponta. Um array ou objeto declarado com `const` continua mutável."
            ],
            codeBlock: {
              language: "javascript",
              filename: "let-const.js",
              code: `console.log(nome) // ReferenceError (Temporal Dead Zone)
let nome = "Daniel"

let contador = 0
contador++            // ok, let permite reatribuir

const taxa = 0.1
// taxa = 0.2         // TypeError: Assignment to constant variable

const usuario = { nome: "Ana" }
usuario.nome = "Bia"  // ok! o objeto é mutável
// usuario = {}       // TypeError: a referência é que é constante

const config = Object.freeze({ api: "/v1" })
config.api = "/v2"    // ignorado (ou erro em strict mode)`
            }
          },
          {
            id: "quando-usar-javascript",
            title: "4. Quando usar cada um no JavaScript",
            content: [
              "A regra que a maioria dos times adota é simples: use `const` por padrão, use `let` quando você realmente precisa reatribuir (contadores, acumuladores, valores que mudam em um loop) e não use `var` em código novo.",
              "Começar com `const` não é só estilo. Quem lê o código sabe, sem procurar, que aquele nome vai apontar para o mesmo valor do início ao fim. Quando aparece um `let`, é um sinal claro de que ali existe estado mudando, e é exatamente onde vale prestar mais atenção."
            ],
            callout: {
              type: "tip",
              title: "Deixe a ferramenta trabalhar por você",
              text: "Ative as regras `prefer-const` e `no-var` do ESLint. Elas apontam automaticamente onde um `let` nunca é reatribuído e onde ainda sobrou um `var`."
            }
          },
          {
            id: "var-csharp",
            title: "5. var no C#: inferência de tipo, não tipagem dinâmica",
            content: [
              "Aqui mora a confusão mais comum para quem vem do JavaScript. Em C#, `var` não cria uma variável \"sem tipo\". Ela pede ao compilador para inferir o tipo a partir do valor à direita, e esse tipo fica fixo para sempre. A variável continua sendo estaticamente e fortemente tipada.",
              "Por isso `var` exige inicialização na mesma linha e só pode ser usada em variáveis locais, não em campos de classe ou parâmetros. Se você realmente quer tipagem dinâmica em C#, a palavra é `dynamic`, que desliga a checagem do compilador e deve ser usada com muito cuidado (interop com COM, JSON sem schema, etc.).",
              "Quanto ao estilo, a convenção mais comum é usar `var` quando o tipo é óbvio pela própria linha, como em `new`, e escrever o tipo explícito quando ele não é evidente, por exemplo no retorno de um método com nome genérico."
            ],
            codeBlock: {
              language: "csharp",
              filename: "Inferencia.cs",
              code: `var idade = 30;                  // int, decidido em tempo de compilação
// idade = "trinta";             // erro CS0029: não converte string em int

var clientes = new List<Cliente>(); // tipo óbvio: bom uso de var
decimal total = CalcularTotal();    // tipo explícito ajuda quem lê

// var x;                        // erro: var precisa ser inicializada

dynamic qualquer = 10;
qualquer = "agora é texto";      // compila, checagem só em runtime
qualquer.MetodoQueNaoExiste();   // RuntimeBinderException ao executar`
            },
            callout: {
              type: "info",
              title: "Mesma palavra, significados diferentes",
              text: "`var` no JavaScript define escopo e regras de reatribuição de uma variável dinâmica. `var` no C# é só um atalho de escrita: o tipo é tão fixo quanto se você tivesse escrito `int` ou `string`."
            }
          },
          {
            id: "const-readonly-csharp",
            title: "6. const e readonly no C#",
            content: [
              "Em C#, `const` é uma constante de compilação. O valor precisa ser conhecido na hora de compilar e só pode ser de tipos primitivos, `string`, enum ou `null`. É implicitamente `static`, e o compilador copia o valor literal em todo lugar que o usa.",
              "`readonly` é para campos que recebem valor uma única vez, na declaração ou no construtor, e depois não mudam. O valor pode ser calculado em tempo de execução e pode ser de qualquer tipo. Assim como o `const` do JavaScript, `readonly` protege a referência, não o conteúdo: uma `readonly List<T>` ainda aceita `Add`.",
              "Para imutabilidade de verdade, o C# moderno oferece `record`, propriedades `init` e coleções imutáveis como `ImmutableList<T>` e `IReadOnlyList<T>`."
            ],
            codeBlock: {
              language: "csharp",
              filename: "Pedido.cs",
              code: `public class Pedido
{
    public const int MaxItens = 50;            // valor fixo em compilação
    public static readonly TimeSpan Prazo = TimeSpan.FromDays(7); // calculado em runtime

    private readonly Guid _id;                 // definido uma vez
    private readonly List<Item> _itens = new();

    public Pedido()
    {
        _id = Guid.NewGuid();                  // ok: dentro do construtor
    }

    public void Adicionar(Item item)
    {
        // _id = Guid.NewGuid();               // erro: campo readonly
        _itens.Add(item);                      // ok: a lista em si é mutável
    }
}

public record Endereco(string Rua, string Cidade); // imutável por padrão`
            },
            callout: {
              type: "warning",
              title: "Cuidado com public const em bibliotecas",
              text: "Como o valor de um `const` é copiado para os assemblies que o usam, mudar uma `public const` em uma biblioteca exige recompilar todos os projetos dependentes. Para valores que podem mudar entre versões, prefira `static readonly`."
            }
          },
          {
            id: "por-que-importa",
            title: "7. Por que escolher a palavra certa importa",
            content: [
              "Escolher entre `const`, `let`, `readonly` ou um tipo explícito é uma forma de documentar a intenção dentro do próprio código. Quem lê sabe o que pode e o que não pode mudar, sem precisar seguir cada linha da função.",
              "Também é uma forma de transformar bugs em erros cedo. Um `const` reatribuído quebra na hora; um `var` com escopo vazado pode passar meses em produção. Em C#, cada informação que você dá ao compilador é uma verificação a mais antes do deploy.",
              "Por fim, em linguagens fracamente tipadas como JavaScript, boa parte da segurança depende de disciplina: `===` em vez de `==`, `const` por padrão e, em projetos maiores, TypeScript para trazer a checagem estática que a linguagem não tem."
            ]
          }
        ],
        conclusion: "Resumindo: no JavaScript, prefira `const`, use `let` quando precisar reatribuir e deixe `var` para o código legado. No C#, `var` é inferência e não dinamismo, `const` é para valores fixos em compilação e `readonly` para valores definidos uma vez em runtime. Entender tipagem forte, fraca, estática e dinâmica é o que faz essas regras deixarem de ser decoreba e virarem decisões conscientes, e é exatamente o tipo de detalhe que aparece em code reviews e entrevistas técnicas."
      }
    },
    {
      title: "Construindo aplicações web modernas com Next.js 15",
      category: "Desenvolvimento",
      date: "2026-08-05 14:30:00",
      image: "/web-development-coding.png",
      excerpt: "Um mergulho nos recursos do Next.js 15: integração com React 19, otimizações de renderização dinâmica e melhorias no App Router.",
      tags: ["Next.js", "React", "TypeScript", "JavaScript", "Desenvolvimento Web"],
      slug: "building-modern-web-apps-nextjs-15",
      author: {
        name: "Daniel Scharp",
        role: "Full-Stack Developer",
        avatar: "https://www.github.com/Danielscharp.png",
      },
      content: {
        intro: "Next.js 15 representa um marco no desenvolvimento React moderno. Combinando o compilador React Compiler, suporte para React 19, melhorias significativas no App Router e uma experiência de cache renovada, a nova versão oferece performance sem precedentes tanto para desenvolvedores quanto para usuários finais.",
        sections: [
          {
            id: "react-19-integration",
            title: "1. Integração com React 19 & React Compiler",
            content: [
              "Uma das maiores inovações trazidas pelo Next.js 15 é o suporte nativo ao React 19 e a integração opcional com o novo React Compiler.",
              "Com o React Compiler, o processo de memorização manual com `useMemo`, `useCallback` e `React.memo` torna-se obsoleto. O compilador otimiza automaticamente o re-render de componentes de forma inteligente durante o tempo de compilação."
            ],
            codeBlock: {
              language: "tsx",
              filename: "app/actions.ts",
              code: `'use server'

import { revalidatePath } from 'next/cache'

export async function updateProfile(formData: FormData) {
  const name = formData.get('name') as string
  
  // Atualização no banco de dados
  await db.user.update({ where: { id: 1 }, data: { name } })
  
  // Revalidação imediata do layout
  revalidatePath('/profile')
}`
            },
            callout: {
              type: "tip",
              title: "Dica de Desempenho",
              text: "No Next.js 15, as requisições `fetch` por padrão não são mais armazenadas em cache indefinidamente. Isso simplifica o manuseio de dados dinâmicos em tempo real."
            }
          },
          {
            id: "async-request-apis",
            title: "2. APIs de Requisição Assíncronas (cookies, headers, params)",
            content: [
              "No Next.js 15, funções como `cookies()`, `headers()`, `params` e `searchParams` tornaram-se assíncronas (`Promise`). Essa mudança prepara o framework para futuras otimizações de renderização paralela e streaming do servidor.",
              "Agora é necessário aguardar a resolução dessas funções usando `await` antes de acessar seus valores."
            ],
            codeBlock: {
              language: "tsx",
              filename: "app/blog/[slug]/page.tsx",
              code: `type Props = {
  params: Promise<{ slug: string }>
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  
  return <h1>Post Slug: {slug}</h1>
}`
            }
          },
          {
            id: "next-form-component",
            title: "3. O novo componente <Form>",
            content: [
              "O Next.js 15 introduziu o componente `<Form>`, estendendo a tag HTML `<form>` tradicional com navegação do lado do cliente, prefetch automático e gerenciamento simplificado de rotas de busca.",
              "Ele é ideal para barras de pesquisa e filtros onde o envio redireciona para páginas de resultado sem recarregar a tela inteira."
            ],
            callout: {
              type: "info",
              title: "Navegação Acelerada",
              text: "Ao enviar um formulário com `<Form action=\"/search\">`, o Next.js realiza o prefetch dos resultados antes mesmo da navegação completar."
            }
          }
        ],
        conclusion: "Adotar o Next.js 15 em seus projetos traz ganho direto em qualidade de código, performance percebida e arquitetura escalável. Se você está migrando um projeto existente, comece atualizando suas rotas dinâmicas para a sintaxe assíncrona e aproveite o ecossistema moderno do React 19."
      }
    },
    {
      title: "Arquitetura de microsserviços: um guia completo",
      category: "Arquitetura",
      date: "2024-03-08 09:15:00",
      image: "/software-architecture.jpg",
      excerpt: "Como projetar microsserviços escaláveis com exemplos reais, API Gateway, service discovery e padrões de comunicação resilientes.",
      tags: ["Arquitetura", "Back-end", ".NET", "DevOps"],
      slug: "microservices-architecture-guide",
      author: {
        name: "Daniel Scharp",
        role: "Full-Stack Developer",
        avatar: "https://www.github.com/Danielscharp.png",
      },
      content: {
        intro: "A arquitetura de microsserviços revolucionou a maneira como construímos e escalamos aplicações empresariais complexas. Em vez de uma aplicação monolítica única, dividimos o sistema em serviços autônomos e focados em um domínio específico de negócio.",
        sections: [
          {
            id: "core-principles",
            title: "1. Princípios Fundamentais dos Microsserviços",
            content: [
              "Para obter sucesso com microsserviços, é essencial respeitar três pilares: Desacoplamento Elevado, Coesão Alta e Autonomia de Banco de Dados.",
              "Cada microsserviço deve ter sua própria base de dados (Database per Service pattern) para evitar acoplamento oculto no nível de banco."
            ],
            callout: {
              type: "warning",
              title: "Atenção ao Monolito Distribuído",
              text: "Se os seus microsserviços compartilham a mesma base de dados e dependem de chamadas síncronas em cadeia para funcionar, você construiu um monolito distribuído com toda a complexidade e nenhuma das vantagens."
            }
          },
          {
            id: "api-gateway-pattern",
            title: "2. API Gateway & Roteamento Centralizado",
            content: [
              "O API Gateway atua como ponto único de entrada para os clientes (Mobile, Web, Integrações externas). Ele é responsável por autenticação, limitação de taxa (rate-limiting), transformação de protocolos e roteamento das requisições para os serviços internos.",
              "Tecnologias populares incluem Ocelot (.NET), YARP, Kong e NGINX."
            ],
            codeBlock: {
              language: "json",
              filename: "ocelot.json",
              code: `{
  "Routes": [
    {
      "DownstreamPathTemplate": "/api/v1/orders/{everything}",
      "DownstreamScheme": "https",
      "DownstreamHostAndPorts": [
        { "Host": "order-service.internal", "Port": 443 }
      ],
      "UpstreamPathTemplate": "/orders/{everything}",
      "UpstreamHttpMethod": [ "Get", "Post" ]
    }
  ]
}`
            }
          },
          {
            id: "resilience-patterns",
            title: "3. Padrões de Resiliência: Circuit Breaker & Retry",
            content: [
              "Em sistemas distribuídos, falhas de rede são inevitáveis. Implementar estratégias de resiliência como Circuit Breaker (Disjuntor) evita que uma falha em um serviço cascateie para toda a aplicação.",
              "No ecossistema .NET, a biblioteca Polly é o padrão da indústria para gerenciar tentativas (Retries), Circuit Breakers e Timeouts."
            ],
            codeBlock: {
              language: "csharp",
              filename: "Services/HttpClientExtensions.cs",
              code: `public static IServiceCollection AddOrderServiceHttpClient(this IServiceCollection services)
{
    services.AddHttpClient<IOrderClient, OrderClient>()
        .AddTransientHttpErrorPolicy(policy => policy.WaitAndRetryAsync(3, retryAttempt =>
            TimeSpan.FromSeconds(Math.Pow(2, retryAttempt))))
        .AddTransientHttpErrorPolicy(policy => policy.CircuitBreakerAsync(5, TimeSpan.FromSeconds(30)));

    return services;
}`
            }
          }
        ],
        conclusion: "A transição para microsserviços traz flexibilidade e escalabilidade incomparáveis, mas exige maturidade em observabilidade (logs centralizados, métricas e tracing com OpenTelemetry) e automação de CI/CD. Avalie sempre se a complexidade operacional se justifica para a escala do seu produto."
      }
    },
  ] satisfies BlogPost[]).sort((a, b) => b.date.localeCompare(a.date)), // mais recente primeiro
}

export const contactData = {
  email: "contato@danielscharp.com.br",
  phone: "+55 (11) 9 8188-9118",
  location: "Barra funda, SP",
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14632.730258880612!2d-46.660583949999996!3d-23.525935250000003!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce580f7c039a63%3A0xcf365b1a0b3158be!2sBarra%20Funda%2C%20S%C3%A3o%20Paulo%20-%20SP!5e0!3m2!1spt-BR!2sbr!4v1765205598114!5m2!1spt-BR!2sbr",
}
