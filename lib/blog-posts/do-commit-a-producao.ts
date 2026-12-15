import type { BlogPost } from "@/lib/portfolio-data"
import { author } from "./author"

export const doCommitAProducaoPost: BlogPost = {
  title: "Do commit à produção: CI/CD, Docker e observabilidade explicados com um projeto real",
  category: "DevOps",
  date: "2026-12-15 09:00:00",
  image: "/blog/do-commit-a-producao.svg",
  excerpt: "Escrever o código é só metade do trabalho. Veja como montar um pipeline de CI/CD com GitHub Actions, empacotar uma API .NET em Docker com boas práticas e instrumentar a aplicação com OpenTelemetry para saber o que acontece em produção, com lições do deploy deste próprio portfólio.",
  tags: ["CI/CD", "GitHub Actions", "Docker", "Observabilidade", "OpenTelemetry", ".NET"],
  slug: "do-commit-a-producao-ci-cd-docker-observabilidade",
  author,
  content: {
    intro: "Funcionar na minha máquina não é entrega. O código só gera valor quando está em produção, rodando de forma confiável, e quando o time consegue descobrir rapidamente o que deu errado se algo falhar. É isso que este post cobre: o caminho do commit até a produção. Uso dois exemplos. O primeiro é este portfólio, um projeto Next.js que vai para produção automaticamente a cada merge na branch main. O segundo é uma API ASP.NET Core genérica, para mostrar o pipeline completo com testes, imagem Docker e observabilidade.",
    sections: [
      {
        id: "ci-cd",
        title: "1. CI, CD e por que automatizar",
        content: [
          "Integração contínua (CI) significa integrar o código na branch principal com frequência, e a cada integração rodar automaticamente build, testes e verificações de qualidade. O objetivo é descobrir problemas minutos depois de criá-los, e não semanas depois, na véspera de uma release.",
          "Entrega contínua (Continuous Delivery) leva isso adiante: todo commit que passa no pipeline gera um artefato pronto para ir para produção, e o deploy é um botão. Implantação contínua (Continuous Deployment) remove até o botão: passou no pipeline, está em produção.",
          "O ganho não é só velocidade. Deploys pequenos e frequentes são menos arriscados, porque cada um muda pouca coisa, e quando algo quebra fica fácil identificar a causa e reverter.",
        ],
      },
      {
        id: "caso-portfolio",
        title: "2. Um caso real: o deploy deste portfólio",
        content: [
          "Este site é uma aplicação Next.js hospedada como app Node.js na Hostinger. O fluxo é simples: cada alteração entra por pull request e, quando é mergeada na main, a hospedagem faz o build e publica a nova versão automaticamente. Nenhum passo manual, nenhum upload por FTP.",
          "Esse fluxo já me ensinou uma lição clássica de CI/CD. Em um dos deploys, o build passava localmente, mas falhava no servidor: o Turbopack, bundler padrão das versões mais novas do Next.js, quebrava no processamento de CSS no ambiente da hospedagem. A solução foi fixar o build com o webpack (next build --webpack) e manter o lockfile do pnpm sempre sincronizado com o package.json, para que o servidor instale exatamente as mesmas versões que eu testei.",
          "A lição vale para qualquer stack: o ambiente de build precisa ser reproduzível. Lockfile versionado, versão do runtime fixada e, quando possível, o mesmo build rodando no CI antes do merge, para que a falha apareça no pull request e não em produção.",
        ],
        callout: {
          type: "tip",
          title: "Lockfile não é opcional",
          text: "package-lock.json, pnpm-lock.yaml ou packages.lock.json garantem builds determinísticos. Sem eles, uma dependência transitiva pode mudar de versão entre o seu teste e o deploy.",
        },
      },
      {
        id: "pipeline",
        title: "3. Pipeline de CI com GitHub Actions",
        content: [
          "Para a API .NET, o pipeline roda em todo pull request e em todo push na main. Ele restaura dependências, compila, roda os testes e, só na main, gera e publica a imagem Docker.",
          "Algumas práticas que fazem diferença: cache das dependências para acelerar o pipeline, build em modo Release com warnings tratados como erro e branch protection exigindo que o pipeline passe antes do merge.",
        ],
        codeBlock: {
          language: "yaml",
          filename: ".github/workflows/ci.yml",
          code: `name: ci

on:
  pull_request:
  push:
    branches: [main]

jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6

      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: "10.0.x"

      - name: Restore
        run: dotnet restore

      - name: Build
        run: dotnet build --no-restore -c Release -warnaserror

      - name: Test
        run: dotnet test --no-build -c Release --logger trx

  docker:
    needs: build-test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v6
      - name: Build e push da imagem
        run: |
          echo "\${{ secrets.GITHUB_TOKEN }}" | docker login ghcr.io -u \${{ github.actor }} --password-stdin
          docker build -t ghcr.io/\${{ github.repository }}:\${{ github.sha }} .
          docker push ghcr.io/\${{ github.repository }}:\${{ github.sha }}`,
        },
        callout: {
          type: "warning",
          title: "Segredos fora do código",
          text: "Credenciais de banco, chaves de API e tokens de deploy ficam nos secrets do repositório ou do ambiente, nunca no YAML. Use também o princípio do menor privilégio: o token do pipeline só deve ter as permissões de que o job precisa.",
        },
      },
      {
        id: "docker",
        title: "4. Docker: empacotando a API",
        content: [
          "Um contêiner empacota a aplicação com tudo de que ela precisa para rodar. A mesma imagem testada no CI é a que roda em homologação e em produção, o que elimina boa parte dos problemas de ambiente.",
          "O Dockerfile abaixo usa multi-stage build: a imagem do SDK, grande, só existe na etapa de compilação, e a imagem final leva apenas o runtime do ASP.NET e os binários publicados. Ela também roda com um usuário sem privilégios de root, que as imagens oficiais do .NET já disponibilizam.",
          "Vale saber que, desde o .NET 8, também é possível gerar a imagem sem Dockerfile, com dotnet publish e a opção de publicação em contêiner do próprio SDK.",
        ],
        codeBlock: {
          language: "dockerfile",
          filename: "Dockerfile",
          code: `# Etapa 1: build com o SDK
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copiar só os .csproj primeiro aproveita o cache de camadas no restore
COPY src/Loja.Api/Loja.Api.csproj src/Loja.Api/
RUN dotnet restore src/Loja.Api/Loja.Api.csproj

COPY . .
RUN dotnet publish src/Loja.Api/Loja.Api.csproj -c Release -o /app --no-restore

# Etapa 2: imagem final, só com o runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .

# Usuário sem privilégios, já presente nas imagens oficiais do .NET
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Loja.Api.dll"]`,
        },
      },
      {
        id: "observabilidade",
        title: "5. Observabilidade: logs, métricas e traces",
        content: [
          "Monitoramento responde \"está funcionando?\". Observabilidade responde \"por que não está funcionando?\". Ela se apoia em três sinais: logs (eventos detalhados), métricas (números agregados ao longo do tempo, como requisições por segundo e latência) e traces (o caminho de uma requisição através dos componentes do sistema).",
          "OpenTelemetry é o padrão aberto para coletar esses sinais, e o .NET tem suporte de primeira classe. Com poucas linhas, cada requisição HTTP e cada chamada a outros serviços passam a gerar traces e métricas, enviados via protocolo OTLP para a ferramenta que você preferir: Grafana, Jaeger, Azure Monitor, Datadog ou o dashboard do .NET Aspire em desenvolvimento.",
          "Health checks completam o quadro: um endpoint que o orquestrador ou o balanceador de carga consulta para saber se a instância está saudável e pode receber tráfego.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "Program.cs",
          code: `// dotnet add package OpenTelemetry.Extensions.Hosting
// dotnet add package OpenTelemetry.Instrumentation.AspNetCore
// dotnet add package OpenTelemetry.Instrumentation.Http
// dotnet add package OpenTelemetry.Exporter.OpenTelemetryProtocol
builder.Services.AddOpenTelemetry()
    .ConfigureResource(r => r.AddService("loja-api"))
    .WithTracing(t => t
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddOtlpExporter())
    .WithMetrics(m => m
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddOtlpExporter());

builder.Logging.AddOpenTelemetry(o => o.AddOtlpExporter());

builder.Services.AddHealthChecks()
    .AddDbContextCheck<LojaDbContext>(); // pacote ...HealthChecks.EntityFrameworkCore

var app = builder.Build();
app.MapHealthChecks("/health");`,
        },
        callout: {
          type: "tip",
          title: "Logs estruturados",
          text: "Escreva logger.LogInformation(\"Pedido {PedidoId} criado\", id) em vez de concatenar strings. O valor vira um campo pesquisável, e você consegue filtrar todos os eventos de um pedido específico em segundos.",
        },
      },
      {
        id: "fechando-o-ciclo",
        title: "6. Fechando o ciclo",
        content: [
          "O pipeline completo fica assim: commit, pull request com build e testes automáticos, revisão, merge, imagem gerada e publicada, deploy e, em produção, telemetria mostrando se a nova versão se comporta bem. Se as métricas pioram, o rollback é voltar para a imagem anterior.",
          "Não é preciso implementar tudo de uma vez. Um pipeline que só compila e roda testes já é um enorme avanço sobre deploy manual. Depois vêm Docker, deploy automático e observabilidade, um passo de cada vez.",
        ],
        callout: {
          type: "info",
          title: "Em entrevistas",
          text: "Perguntas sobre como seu código chega em produção mostram se você enxerga o ciclo completo. Ter um projeto pessoal com pipeline de verdade, como um portfólio com deploy automático, é uma ótima forma de demonstrar isso.",
        },
      },
    ],
    conclusion: "Entregar software de qualidade vai além de escrever bom código: envolve um pipeline que valida cada mudança automaticamente, um empacotamento reproduzível que roda igual em qualquer ambiente e visibilidade suficiente para entender o comportamento do sistema em produção. GitHub Actions, Docker e OpenTelemetry tornam tudo isso acessível até para projetos pequenos. Comece com o básico, automatize um passo de cada vez e trate cada falha de deploy como uma oportunidade de deixar o processo mais robusto.",
    references: [
      {
        title: "Building and testing .NET",
        source: "GitHub Docs",
        url: "https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-net",
      },
      {
        title: "Containerize an app with Docker tutorial",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/dotnet/core/docker/build-container",
      },
      {
        title: "Containerize an app with dotnet publish",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/dotnet/core/containers/sdk-publish",
      },
      {
        title: ".NET Observability with OpenTelemetry",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/dotnet/core/diagnostics/observability-with-otel",
      },
      {
        title: "Publicando aplicações .NET como containers sem Dockerfile",
        source: "balta.io",
        url: "https://balta.io/articles/publicando-aplicacoes-dotnet-como-containers-sem-dockerfile",
      },
      {
        title: "ASP.NET HealthCheck",
        source: "balta.io",
        url: "https://balta.io/articles/aspnet-health-check",
      },
      {
        title: "Guia completo sobre a cultura DevOps para iniciantes",
        source: "Alura",
        url: "https://www.alura.com.br/artigos/o-que-e-devops",
      },
    ],
  },
}
