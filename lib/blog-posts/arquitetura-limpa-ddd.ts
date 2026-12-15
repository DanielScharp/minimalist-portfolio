import type { BlogPost } from "@/lib/portfolio-data"
import { author } from "./author"

export const arquiteturaLimpaDddPost: BlogPost = {
  title: "Arquitetura Limpa e DDD para iniciantes: camadas, entidades e como organizar um projeto ASP.NET",
  category: "Arquitetura",
  date: "2025-03-18 09:00:00",
  image: "/blog/arquitetura-limpa-ddd.svg",
  excerpt: "Arquitetura Limpa e Domain-Driven Design parecem assuntos de arquiteto sênior, mas as ideias centrais são simples: proteger a regra de negócio e falar a língua do domínio. Veja como organizar uma solução ASP.NET Core em camadas, com entidades ricas, value objects e casos de uso.",
  tags: ["Clean Architecture", "DDD", ".NET", "ASP.NET Core", "C#", "Arquitetura"],
  slug: "arquitetura-limpa-e-ddd-para-iniciantes",
  author,
  content: {
    intro: "Quem já trabalhou em um projeto onde a regra de negócio estava espalhada entre controllers, stored procedures e o front-end sabe o quanto isso dificulta qualquer mudança. Arquitetura Limpa e Domain-Driven Design (DDD) atacam esse problema de ângulos complementares. A Arquitetura Limpa, descrita por Robert C. Martin, define como organizar as dependências para que o núcleo do sistema não dependa de detalhes como banco de dados ou framework web. O DDD, proposto por Eric Evans, mostra como modelar esse núcleo a partir da linguagem e das regras do negócio. Neste post eu explico os conceitos essenciais e mostro como aplicá-los em uma solução ASP.NET Core sem cair no excesso de cerimônia.",
    sections: [
      {
        id: "regra-da-dependencia",
        title: "1. A regra da dependência",
        content: [
          "A Arquitetura Limpa costuma ser desenhada como círculos concêntricos. No centro ficam as entidades e regras de negócio; em volta, os casos de uso da aplicação; depois, adaptadores como controllers e repositórios; e na borda, frameworks, banco de dados e serviços externos.",
          "A única regra que importa de verdade é a regra da dependência: o código só pode depender de algo mais para dentro, nunca para fora. O domínio não sabe que existe Entity Framework, ASP.NET ou RabbitMQ. Quem precisa de banco é a camada de fora, que implementa interfaces definidas pela camada de dentro.",
          "O resultado prático é que a regra de negócio pode ser testada sem infraestrutura e sobrevive a trocas de tecnologia. Hexagonal (Ports and Adapters) e Onion Architecture seguem essa mesma ideia com nomes diferentes.",
        ],
      },
      {
        id: "estrutura",
        title: "2. Como organizar a solução ASP.NET Core",
        content: [
          "Uma estrutura comum, e que funciona bem para a maioria dos projetos, tem quatro projetos. Domain contém entidades, value objects, eventos de domínio e interfaces de repositório, sem nenhuma dependência externa. Application contém os casos de uso, que orquestram o domínio e dependem só dele. Infrastructure implementa persistência, mensageria e integrações. Api é a camada web, que recebe requisições e chama os casos de uso.",
          "As referências entre projetos garantem a regra da dependência em tempo de compilação: Domain não referencia ninguém, Application referencia Domain, Infrastructure referencia Application e Domain, e Api junta tudo na configuração de injeção de dependência.",
        ],
        codeBlock: {
          language: "bash",
          filename: "estrutura",
          code: `src/
  Loja.Domain/            # entidades, value objects, interfaces (zero dependências)
    Pedidos/
      Pedido.cs
      ItemPedido.cs
      StatusPedido.cs
      IPedidoRepository.cs
    Comum/
      Dinheiro.cs
  Loja.Application/       # casos de uso; depende só do Domain
    Pedidos/
      CriarPedido.cs
      CancelarPedido.cs
  Loja.Infrastructure/    # EF Core, e-mail, mensageria
    Persistencia/
      LojaDbContext.cs
      PedidoRepository.cs
  Loja.Api/               # endpoints, autenticação, DI
    Program.cs
tests/
  Loja.Domain.Tests/
  Loja.Application.Tests/`,
        },
        callout: {
          type: "tip",
          title: "Organize por funcionalidade dentro das camadas",
          text: "Pastas como Pedidos e Clientes dentro de cada projeto escalam muito melhor do que pastas genéricas como Services e Models com cinquenta arquivos cada.",
        },
      },
      {
        id: "entidades-ricas",
        title: "3. Entidades ricas em vez de modelos anêmicos",
        content: [
          "Um modelo anêmico é uma classe só com propriedades públicas get e set, e toda a lógica vive em serviços. Isso permite que qualquer parte do código coloque o objeto em um estado inválido, como um pedido cancelado com itens novos.",
          "No DDD, a entidade protege suas próprias regras (invariantes). Os setters são privados e as mudanças de estado acontecem por métodos com nomes do negócio. Se a regra diz que um pedido pago não pode receber itens, essa verificação mora dentro do Pedido, em um único lugar.",
          "O Pedido aqui também é uma raiz de agregado: os itens só são alterados através dele, o que garante que o total e o status estejam sempre consistentes.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "Loja.Domain/Pedidos/Pedido.cs",
          code: `public class Pedido
{
    private readonly List<ItemPedido> _itens = [];

    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid ClienteId { get; private set; }
    public StatusPedido Status { get; private set; } = StatusPedido.Rascunho;
    public IReadOnlyCollection<ItemPedido> Itens => _itens.AsReadOnly();
    public Dinheiro Total => _itens.Aggregate(Dinheiro.Zero, (t, i) => t + i.Subtotal);

    private Pedido() { } // exigido pelo EF Core

    public Pedido(Guid clienteId) => ClienteId = clienteId;

    public void AdicionarItem(Guid produtoId, Dinheiro precoUnitario, int quantidade)
    {
        if (Status != StatusPedido.Rascunho)
            throw new DomainException("Só é possível alterar pedidos em rascunho.");
        if (quantidade <= 0)
            throw new DomainException("Quantidade deve ser maior que zero.");

        _itens.Add(new ItemPedido(produtoId, precoUnitario, quantidade));
    }

    public void Confirmar()
    {
        if (_itens.Count == 0)
            throw new DomainException("Pedido sem itens não pode ser confirmado.");
        Status = StatusPedido.Confirmado;
    }
}`,
        },
      },
      {
        id: "value-objects",
        title: "4. Value objects: tipos que carregam significado",
        content: [
          "Representar dinheiro como decimal, e-mail como string e CPF como string funciona até alguém somar reais com dólares ou salvar um e-mail inválido. Value objects são tipos pequenos e imutáveis, definidos pelo seu valor e não por uma identidade, que concentram validação e comportamento.",
          "Em C#, records são perfeitos para isso: já vêm com igualdade por valor e imutabilidade.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "Loja.Domain/Comum/Dinheiro.cs",
          code: `public sealed record Dinheiro
{
    public decimal Valor { get; }
    public string Moeda { get; }

    public Dinheiro(decimal valor, string moeda = "BRL")
    {
        if (valor < 0) throw new DomainException("Valor não pode ser negativo.");
        Valor = decimal.Round(valor, 2);
        Moeda = moeda;
    }

    public static Dinheiro Zero => new(0);

    public static Dinheiro operator +(Dinheiro a, Dinheiro b)
    {
        if (a.Moeda != b.Moeda)
            throw new DomainException("Não é possível somar moedas diferentes.");
        return new Dinheiro(a.Valor + b.Valor, a.Moeda);
    }

    public Dinheiro Multiplicar(int fator) => new(Valor * fator, Moeda);
}`,
        },
      },
      {
        id: "casos-de-uso",
        title: "5. Casos de uso na camada de aplicação",
        content: [
          "O caso de uso coordena o fluxo: carrega o que precisa pelos repositórios, chama os métodos do domínio e persiste o resultado. Ele não contém regra de negócio; se você se pegar escrevendo um if de regra no caso de uso, provavelmente ele pertence à entidade.",
          "Muitos projetos usam MediatR para despachar comandos e queries, mas não é obrigatório. Uma classe simples com um método Executar, injetada no endpoint, resolve bem e tem menos mágica.",
        ],
        callout: {
          type: "info",
          title: "Linguagem ubíqua",
          text: "Um conceito central do DDD é usar no código as mesmas palavras que o negócio usa. Se o time de vendas fala em \"confirmar pedido\", o método se chama Confirmar, e não UpdateStatus(2). Isso reduz ruídos de tradução entre negócio e tecnologia.",
        },
      },
      {
        id: "quando-usar",
        title: "6. Quando vale a pena (e quando é exagero)",
        content: [
          "DDD tático e Arquitetura Limpa brilham em domínios com regras de negócio ricas, que mudam com frequência e precisam durar anos. Em um CRUD administrativo simples, quatro projetos e entidades ricas podem ser só cerimônia; uma API enxuta bem organizada resolve.",
          "O DDD também tem uma parte estratégica, com conceitos como bounded contexts e mapas de contexto, que ajuda a dividir sistemas grandes. Ela é especialmente útil para decidir fronteiras de módulos ou de microsserviços.",
        ],
        callout: {
          type: "tip",
          title: "Comece pelo domínio",
          text: "Se você só puder adotar uma coisa, adote entidades que protegem suas invariantes e um projeto de domínio sem dependências. É o que traz mais retorno com menos estrutura.",
        },
      },
    ],
    conclusion: "Arquitetura Limpa e DDD não são sobre ter muitos projetos na solução, e sim sobre colocar a regra de negócio no centro, protegida de detalhes de infraestrutura e escrita na linguagem do negócio. A regra da dependência mantém o núcleo testável e independente de frameworks; entidades ricas e value objects impedem estados inválidos; casos de uso orquestram sem roubar responsabilidades do domínio. Aplicadas com bom senso, essas ideias deixam o sistema mais fácil de entender, testar e evoluir.",
    references: [
      {
        title: "The Clean Architecture",
        source: "The Clean Code Blog (Robert C. Martin)",
        url: "https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html",
      },
      {
        title: "Common web application architectures",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/common-web-application-architectures",
      },
      {
        title: "Designing a DDD-oriented microservice",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/ddd-oriented-microservice",
      },
      {
        title: "Como criar bons Value Objects em C#",
        source: "balta.io",
        url: "https://balta.io/articles/como-criar-bons-value-objects-em-csharp",
      },
      {
        title: "Data Driven vs Domain Driven",
        source: "balta.io",
        url: "https://balta.io/articles/data-driven-vs-domain-driven",
      },
      {
        title: ".NET - Usando a abordagem DDD: Padrões e práticas",
        source: "Macoratti.net",
        url: "https://macoratti.net/23/10/net_dddpatternpract1.htm",
      },
      {
        title: "Arquitetura .NET: modelando aplicações com Domain-Driven Design Tático",
        source: "Alura",
        url: "https://www.alura.com.br/conteudo/arquitetura-dotnet-modelando-aplicacoes-domain-driven-design-tatico",
      },
    ],
  },
}
