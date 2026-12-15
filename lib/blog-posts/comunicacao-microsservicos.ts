import type { BlogPost } from "@/lib/portfolio-data"
import { author } from "./author"

export const comunicacaoMicrosservicosPost: BlogPost = {
  title: "Comunicação entre microsserviços: REST, gRPC, mensageria e o padrão Saga",
  category: "Arquitetura",
  date: "2026-02-10 09:00:00",
  image: "/blog/comunicacao-microsservicos.svg",
  excerpt: "Como serviços conversam define a resiliência do sistema inteiro. Veja quando usar REST, gRPC ou mensageria com RabbitMQ e Kafka, o que é consistência eventual e como o padrão Saga substitui a transação distribuída.",
  tags: ["Microsserviços", "gRPC", "RabbitMQ", "Kafka", "Saga", ".NET"],
  slug: "comunicacao-entre-microsservicos-rest-grpc-mensageria-saga",
  author,
  content: {
    intro: "Depois de decidir dividir um sistema em serviços, a pergunta seguinte é: como eles vão conversar? Essa escolha impacta latência, acoplamento, resiliência e até a forma como o time depura problemas em produção. Não existe uma resposta única. Na maioria dos sistemas maduros convivem chamadas síncronas (REST ou gRPC) para consultas e mensageria assíncrona para propagar mudanças. Neste post eu explico cada opção, quando usar, os cuidados que evitam incidentes e como manter dados consistentes sem transações distribuídas, usando o padrão Saga.",
    sections: [
      {
        id: "sincrono-vs-assincrono",
        title: "1. Síncrono ou assíncrono: a decisão que vem antes do protocolo",
        content: [
          "Na comunicação síncrona, o serviço A chama o B e espera a resposta. É simples de entender, mas cria acoplamento temporal: se B estiver fora do ar ou lento, A também fica. Uma cadeia de cinco chamadas síncronas tem a disponibilidade multiplicada das cinco.",
          "Na comunicação assíncrona, A publica uma mensagem e segue a vida. B processa quando puder. Isso desacopla os serviços no tempo e absorve picos de carga, mas o resultado deixa de ser imediato e o sistema passa a ser eventualmente consistente.",
          "Uma boa regra prática: use síncrono quando o usuário precisa da resposta agora para continuar (consultar o preço de um produto) e assíncrono para propagar fatos que já aconteceram (pedido criado, pagamento aprovado).",
        ],
      },
      {
        id: "rest-resiliencia",
        title: "2. REST com resiliência",
        content: [
          "REST sobre HTTP com JSON é o padrão mais comum e interoperável: qualquer linguagem fala, é fácil de inspecionar e de testar com ferramentas como Postman ou curl. É a escolha natural para APIs públicas e para a maioria das chamadas internas simples.",
          "O erro comum é tratar uma chamada HTTP como uma chamada de método. Toda chamada entre serviços precisa de timeout, retry com backoff para falhas transitórias e circuit breaker para não martelar um serviço que já está caindo. No .NET 8 em diante, o pacote Microsoft.Extensions.Http.Resilience entrega isso com uma linha.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "Program.cs",
          code: `// dotnet add package Microsoft.Extensions.Http.Resilience
builder.Services
    .AddHttpClient<CatalogoClient>(client =>
    {
        client.BaseAddress = new Uri("https://catalogo-api");
    })
    // Retry com backoff exponencial, circuit breaker e timeouts
    .AddStandardResilienceHandler();

public class CatalogoClient(HttpClient http)
{
    public Task<ProdutoDto?> ObterAsync(Guid id, CancellationToken ct) =>
        http.GetFromJsonAsync<ProdutoDto>($"/produtos/{id}", ct);
}`,
        },
        callout: {
          type: "warning",
          title: "Retry só em operações idempotentes",
          text: "Repetir um GET é seguro. Repetir um POST que cria um pagamento pode cobrar o cliente duas vezes. Para operações de escrita, use uma chave de idempotência que o servidor reconheça.",
        },
      },
      {
        id: "grpc",
        title: "3. gRPC: contratos fortes e alta performance",
        content: [
          "gRPC usa HTTP/2 e Protocol Buffers, um formato binário muito mais compacto que JSON. O contrato é definido em um arquivo .proto, e o código de cliente e servidor é gerado automaticamente para várias linguagens. Isso traz tipagem forte de ponta a ponta e detecta quebras de contrato em tempo de compilação.",
          "É uma ótima escolha para comunicação interna entre serviços com alto volume de chamadas, para streaming bidirecional e quando a latência importa. Por outro lado, o suporte direto em navegadores é limitado (exige gRPC-Web) e o tráfego binário é menos amigável para depurar.",
        ],
        codeBlock: {
          language: "protobuf",
          filename: "estoque.proto",
          code: `syntax = "proto3";

option csharp_namespace = "Loja.Estoque.Grpc";

service Estoque {
  rpc ConsultarDisponibilidade (ConsultaRequest) returns (ConsultaReply);
}

message ConsultaRequest {
  string produto_id = 1;
  int32 quantidade = 2;
}

message ConsultaReply {
  bool disponivel = 1;
  int32 quantidade_em_estoque = 2;
}`,
        },
      },
      {
        id: "mensageria",
        title: "4. Mensageria: RabbitMQ e Kafka",
        content: [
          "Com um broker de mensagens, o serviço que produz um evento não precisa saber quem vai consumi-lo. O serviço de pedidos publica PedidoCriado, e estoque, faturamento e notificações reagem cada um no seu ritmo. Adicionar um novo consumidor não exige mudar o produtor.",
          "RabbitMQ é um message broker tradicional: trabalha com filas e exchanges, roteamento flexível e remove a mensagem depois que ela é confirmada. É excelente para distribuir trabalho e comandos entre serviços. Kafka é uma plataforma de log distribuído: mensagens ficam retidas por um período, consumidores controlam o próprio offset e podem reprocessar o histórico. Brilha em alto volume, streaming de eventos e quando vários sistemas precisam ler os mesmos dados.",
          "Independentemente do broker, assuma entrega pelo menos uma vez. A mesma mensagem pode chegar duas vezes, então o consumidor precisa ser idempotente, por exemplo registrando os IDs de mensagens já processadas.",
        ],
        callout: {
          type: "tip",
          title: "Padrão Outbox",
          text: "Salvar no banco e publicar no broker são duas operações separadas; se a aplicação cair no meio, você perde o evento. O Outbox grava o evento em uma tabela na mesma transação do dado de negócio, e um processo em background publica depois. Bibliotecas como MassTransit e NServiceBus já trazem essa implementação.",
        },
      },
      {
        id: "saga",
        title: "5. Consistência eventual e o padrão Saga",
        content: [
          "Em um monólito, criar o pedido, reservar o estoque e cobrar o cartão cabem em uma transação: ou tudo acontece, ou nada. Com cada serviço dono do seu banco, essa transação não existe mais, e transações distribuídas (two-phase commit) são lentas e frágeis demais para a maioria dos cenários.",
          "Uma Saga quebra a operação em uma sequência de transações locais. Cada passo publica um evento ou comando que dispara o próximo. Se algum passo falha, a saga executa transações de compensação que desfazem semanticamente o que já foi feito: liberar o estoque reservado, estornar o pagamento, cancelar o pedido.",
          "Existem duas formas de coordenar. Na coreografia, cada serviço escuta eventos e decide o que fazer, sem um coordenador central; é simples para fluxos curtos, mas fica difícil de visualizar quando cresce. Na orquestração, um componente central (o orquestrador) diz a cada serviço o que fazer e mantém o estado da saga; é mais fácil de entender e monitorar em fluxos longos.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "PedidoSaga.cs",
          code: `// Orquestração simplificada: cada passo tem sua compensação
public class PedidoSaga(IEstoque estoque, IPagamentos pagamentos, IPedidos pedidos)
{
    public async Task ExecutarAsync(Pedido pedido)
    {
        await estoque.ReservarAsync(pedido.Id, pedido.Itens);
        try
        {
            await pagamentos.CobrarAsync(pedido.Id, pedido.Total);
        }
        catch (PagamentoRecusadoException)
        {
            // Compensação: desfaz semanticamente o passo anterior
            await estoque.LiberarReservaAsync(pedido.Id);
            await pedidos.CancelarAsync(pedido.Id, "Pagamento recusado");
            return;
        }

        await pedidos.ConfirmarAsync(pedido.Id);
    }
}
// Em produção, o estado da saga é persistido e os passos trafegam
// por mensagens, para sobreviver a quedas no meio do fluxo.`,
        },
        callout: {
          type: "info",
          title: "Compensar não é apagar",
          text: "Uma compensação não volta no tempo: o e-mail de \"pedido recebido\" já foi enviado. Por isso compensações costumam gerar novos registros (estorno, cancelamento) em vez de deletar dados, o que também preserva a auditoria.",
        },
      },
    ],
    conclusion: "Escolher como microsserviços se comunicam é escolher onde o sistema vai falhar e como vai se recuperar. Use chamadas síncronas, REST ou gRPC, quando a resposta é necessária na hora, sempre com timeout e resiliência. Use mensageria para propagar fatos e desacoplar serviços, com consumidores idempotentes e Outbox. E quando uma operação de negócio atravessa vários serviços, modele-a como uma Saga com compensações explícitas. Saber explicar esses trade-offs é exatamente o que entrevistas de system design procuram.",
    references: [
      {
        title: "Communication in a microservice architecture",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/dotnet/architecture/microservices/architect-microservice-container-applications/communication-in-microservice-architecture",
      },
      {
        title: "Overview for gRPC on .NET",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/aspnet/core/grpc/?view=aspnetcore-10.0",
      },
      {
        title: "Saga Design Pattern",
        source: "Azure Architecture Center",
        url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/saga",
      },
      {
        title: "Pattern: Saga",
        source: "microservices.io (Chris Richardson)",
        url: "https://microservices.io/patterns/data/saga.html",
      },
      {
        title: "Microsserviços na prática: mensageria com RabbitMQ",
        source: "Alura",
        url: "https://www.alura.com.br/conteudo/microsservicos-pratica-mensageria-rabbitmq",
      },
      {
        title: ".NET - Apresentando a arquitetura de Microsserviços",
        source: "Macoratti.net",
        url: "https://macoratti.net/23/11/net_microsservarq1.htm",
      },
      {
        title: "Queue-based load leveling: o que é e quando falha",
        source: "balta.io",
        url: "https://balta.io/articles/queue-based-load-leveling-o-que-e-e-quando-falha",
      },
    ],
  },
}
