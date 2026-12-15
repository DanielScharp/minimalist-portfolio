import type { BlogPost } from "@/lib/portfolio-data"
import { author } from "./author"

export const monolitoMicrosservicosPost: BlogPost = {
  title: "Monólito ou microsserviços? Os custos escondidos e por que o monólito modular costuma ser o melhor começo",
  category: "Arquitetura",
  date: "2026-12-15 16:00:00",
  image: "/blog/monolito-microsservicos.svg",
  excerpt: "Microsserviços resolvem problemas reais, mas cobram caro: rede, consistência, observabilidade e operação. Entenda quando cada arquitetura faz sentido e como um monólito modular bem feito prepara o terreno para extrair serviços no futuro.",
  tags: ["Microsserviços", "Arquitetura", ".NET", "Monólito Modular", "System Design"],
  slug: "monolito-ou-microsservicos",
  author,
  content: {
    intro: "Em muitas conversas de arquitetura, microsserviços aparecem como sinônimo de \"sistema moderno\" e o monólito como algo a ser evitado. Na prática, essa é uma das decisões mais caras que um time pode tomar cedo demais. Microsserviços são uma solução para problemas de escala organizacional e de deploy, e trazem junto um pacote de complexidade distribuída. Neste post eu comparo as duas abordagens sem torcida, mostro os custos que raramente aparecem nos slides e explico por que o monólito modular é, na maioria dos casos, o ponto de partida mais inteligente.",
    sections: [
      {
        id: "definicoes",
        title: "1. Do que estamos falando",
        content: [
          "Um monólito é uma aplicação implantada como uma única unidade: um processo, um deploy, normalmente um banco de dados. Isso não quer dizer código bagunçado. Um monólito pode ser muito bem organizado.",
          "Microsserviços são um estilo em que o sistema é dividido em serviços pequenos, implantados de forma independente, cada um dono dos próprios dados e se comunicando pela rede. A palavra-chave é independência: se dois serviços sempre precisam ser implantados juntos, você tem um monólito distribuído, que combina o pior dos dois mundos.",
          "Entre os dois existe o monólito modular: um único deploy, mas dividido internamente em módulos com fronteiras explícitas, cada um com sua API pública e, idealmente, seu próprio schema no banco.",
        ],
      },
      {
        id: "custos-escondidos",
        title: "2. Os custos escondidos dos microsserviços",
        content: [
          "Rede não é confiável. Uma chamada de método que nunca falhava vira uma chamada HTTP que pode dar timeout, retornar 503 ou chegar duplicada. Você passa a precisar de retry, circuit breaker, idempotência e timeouts bem configurados.",
          "Consistência deixa de ser trivial. Sem uma transação de banco que englobe tudo, um pedido pode ser criado no serviço de pedidos e falhar no de pagamentos. Entram em cena consistência eventual, mensageria e padrões como Saga e Outbox.",
          "Observabilidade vira obrigatória. Um erro que antes aparecia em uma stack trace agora atravessa cinco serviços. Sem tracing distribuído, logs correlacionados e métricas, depurar produção vira adivinhação.",
          "E existe o custo operacional: pipelines por serviço, versionamento de contratos, orquestração de contêineres, gestão de segredos e ambientes locais que exigem subir dez contêineres para testar uma funcionalidade.",
        ],
        callout: {
          type: "warning",
          title: "Lei de Conway",
          text: "Sistemas tendem a refletir a estrutura de comunicação da organização que os cria. Microsserviços funcionam melhor quando existem times independentes, cada um dono de um serviço. Com um time de três pessoas, dez serviços significam três pessoas cuidando de dez deploys.",
        },
      },
      {
        id: "quando-microsservicos",
        title: "3. Quando microsserviços fazem sentido",
        content: [
          "Quando vários times precisam entregar de forma independente e o deploy único virou gargalo, com filas de merge e releases travadas por uma parte do sistema que não está pronta.",
          "Quando partes do sistema têm necessidades de escala muito diferentes. Por exemplo, um módulo de processamento de imagens que precisa de muita CPU, enquanto o resto é um CRUD leve.",
          "Quando há requisitos distintos de tecnologia, disponibilidade ou compliance que justificam isolar um componente.",
          "Em comum, todos esses motivos pressupõem que o domínio já é bem conhecido. Dividir um sistema em serviços exige acertar as fronteiras, e fronteiras erradas entre serviços são muito mais caras de corrigir do que fronteiras erradas entre módulos.",
        ],
      },
      {
        id: "monolito-modular",
        title: "4. O monólito modular na prática",
        content: [
          "A ideia é ter as vantagens de organização dos microsserviços sem pagar o custo da distribuição. Cada módulo representa um contexto do negócio (Pedidos, Catálogo, Pagamentos), expõe uma interface pública e esconde todo o resto como internal.",
          "Módulos não acessam as tabelas uns dos outros. Se Pedidos precisa de informação do Catálogo, chama a API pública do módulo ou reage a um evento. Assim, se um dia o Catálogo precisar virar um serviço separado, a fronteira já existe e a extração é muito mais mecânica.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "Modules/Catalogo/CatalogoModule.cs",
          code: `// Estrutura da solução
// src/
//   Loja.Api/                     -> host único (um deploy)
//   Modules/Catalogo/             -> módulo com fronteira explícita
//   Modules/Pedidos/
//   Modules/Pagamentos/

namespace Loja.Modules.Catalogo;

// Única porta de entrada pública do módulo
public interface ICatalogoApi
{
    Task<ProdutoResumo?> ObterProdutoAsync(Guid produtoId);
}

public record ProdutoResumo(Guid Id, string Nome, decimal Preco);

// Implementação e detalhes ficam internos ao módulo
internal sealed class CatalogoApi(CatalogoDbContext db) : ICatalogoApi
{
    public async Task<ProdutoResumo?> ObterProdutoAsync(Guid produtoId) =>
        await db.Produtos
            .Where(p => p.Id == produtoId)
            .Select(p => new ProdutoResumo(p.Id, p.Nome, p.Preco))
            .FirstOrDefaultAsync();
}

public static class CatalogoModule
{
    public static IServiceCollection AddCatalogo(this IServiceCollection services, string conn)
    {
        // Cada módulo com seu próprio schema no mesmo banco
        services.AddDbContext<CatalogoDbContext>(o =>
            o.UseSqlServer(conn, sql => sql.MigrationsHistoryTable("__Migrations", "catalogo")));
        services.AddScoped<ICatalogoApi, CatalogoApi>();
        return services;
    }
}`,
        },
        callout: {
          type: "tip",
          title: "Proteja as fronteiras com testes",
          text: "Bibliotecas como NetArchTest ou ArchUnitNET permitem escrever testes que falham se o módulo Pedidos referenciar uma classe interna do Catálogo. É uma forma barata de impedir que o monólito modular vire um monólito acoplado.",
        },
      },
      {
        id: "como-decidir",
        title: "5. Um roteiro para decidir",
        content: [
          "Comece perguntando qual problema você quer resolver. Se a resposta for \"o código está bagunçado\", microsserviços não resolvem; você só vai distribuir a bagunça. Organização se resolve com modularização.",
          "Se o problema é escala de times ou de deploy, e o domínio já está claro, vale extrair o módulo que mais sofre, um de cada vez, começando pelo que tem menos dependências. Martin Fowler descreve exatamente esse caminho no texto Monolith First: os casos de sucesso que ele observou quase sempre começaram como monólito.",
          "Meça antes e depois. Tempo de deploy, frequência de releases, incidentes e tempo de recuperação dizem se a mudança de arquitetura está realmente ajudando.",
        ],
        callout: {
          type: "info",
          title: "Em entrevistas de system design",
          text: "Demonstrar que você conhece os trade-offs pesa mais do que desenhar dez caixinhas. Dizer \"eu começaria com um monólito modular e extrairia o serviço X quando houver tal sinal\" mostra senioridade.",
        },
      },
    ],
    conclusion: "Monólito e microsserviços não são estágios de evolução, são escolhas com custos diferentes. Microsserviços compram independência de deploy e escala ao preço de complexidade distribuída. Para a maioria dos projetos, principalmente no início, um monólito modular com fronteiras bem definidas entrega organização, simplicidade operacional e um caminho claro para extrair serviços quando, e se, a necessidade aparecer.",
    references: [
      {
        title: "bliki: Monolith First",
        source: "Martin Fowler",
        url: "https://martinfowler.com/bliki/MonolithFirst.html",
      },
      {
        title: "Microservice Trade-Offs",
        source: "Martin Fowler",
        url: "https://martinfowler.com/articles/microservice-trade-offs.html",
      },
      {
        title: ".NET Microservices: Architecture for Containerized .NET Applications",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/dotnet/architecture/microservices/",
      },
      {
        title: "Arquitetura - Por que Monolitos Modulares são Melhores Pontos de Partida",
        source: "Macoratti.net",
        url: "https://macoratti.net/26/08/net_whymonolitharebetterthanmicrosservices1.html",
      },
      {
        title: "Projeto - Monolítico, Monolítico Modular e Microsserviços",
        source: "Macoratti.net",
        url: "https://macoratti.net/24/01/net_monolitomodularmicrosserv1.htm",
      },
      {
        title: "Monolíticos, Microsserviços e EDA",
        source: "balta.io",
        url: "https://balta.io/cursos/fundamentos-event-driven-architecture/monoliticos-microsservicos-eda",
      },
    ],
  },
}
