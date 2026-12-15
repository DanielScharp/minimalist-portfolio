import type { BlogPost } from "@/lib/portfolio-data"
import { author } from "./author"

export const testesAutomatizadosPost: BlogPost = {
  title: "Testes automatizados que valem a pena: pirâmide de testes, TDD na prática e o que não testar",
  category: "Qualidade",
  date: "2024-02-20 09:00:00",
  image: "/blog/testes-automatizados.svg",
  excerpt: "Cobertura de 100% não é sinônimo de qualidade. Entenda a pirâmide de testes, veja um ciclo de TDD completo com xUnit, um teste de integração real de API ASP.NET Core e um teste em JavaScript com Vitest, além do que você pode deixar de testar sem culpa.",
  tags: ["Testes", "TDD", "xUnit", "Vitest", "C#", ".NET", "JavaScript"],
  slug: "testes-automatizados-que-valem-a-pena",
  author,
  content: {
    intro: "Testes automatizados são a rede de segurança que permite mudar código com confiança. Sem eles, cada refatoração é uma aposta e cada deploy de sexta-feira vira motivo de ansiedade. Mas uma suíte de testes mal planejada também cobra caro: testes lentos, frágeis, que quebram a cada mudança de implementação e que ninguém confia. Neste post eu mostro como penso uma estratégia de testes que equilibra confiança e custo, com exemplos em C# e JavaScript.",
    sections: [
      {
        id: "piramide",
        title: "1. A pirâmide de testes",
        content: [
          "A pirâmide, popularizada por Mike Cohn, organiza os testes por granularidade. Na base ficam os testes de unidade: muitos, rápidos e isolados, verificando regras de negócio em milissegundos. No meio, os testes de integração, que verificam se as peças funcionam juntas (API, banco, serialização). No topo, poucos testes de ponta a ponta, que simulam o usuário no sistema completo.",
          "A lógica é econômica. Quanto mais alto na pirâmide, mais lento, mais caro de manter e mais difícil de diagnosticar quando falha. Um teste de unidade que falha aponta o método exato; um teste end-to-end que falha diz apenas que algo, em algum lugar, deu errado.",
          "A forma exata importa menos do que o princípio: escreva a maior parte dos testes no nível mais baixo que ainda dá confiança real, e reserve os testes caros para os fluxos críticos do negócio.",
        ],
        callout: {
          type: "info",
          title: "Pirâmide ou troféu?",
          text: "No front-end, muita gente prefere o \"troféu de testes\", com mais ênfase em testes de integração de componentes. Não é contradição: o objetivo continua sendo o máximo de confiança pelo menor custo, e o ponto ótimo muda conforme o tipo de aplicação.",
        },
      },
      {
        id: "tdd",
        title: "2. TDD na prática: vermelho, verde, refatorar",
        content: [
          "No Test-Driven Development você escreve o teste antes do código. O ciclo tem três passos: escrever um teste que falha (vermelho), escrever o mínimo de código para ele passar (verde) e melhorar o código mantendo os testes passando (refatorar).",
          "O maior benefício do TDD não é ter testes, é o design que ele força. Para testar algo antes de ele existir, você precisa pensar na interface pública primeiro, o que naturalmente leva a classes menores e com menos dependências.",
          "Abaixo, um exemplo com uma regra de frete grátis. Os testes vieram primeiro e descrevem o comportamento esperado; a implementação veio depois, só com o necessário para atendê-los.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "CalculadoraFreteTests.cs",
          code: `public class CalculadoraFreteTests
{
    private readonly CalculadoraFrete _sut = new();

    [Fact]
    public void Pedido_acima_de_200_reais_tem_frete_gratis()
    {
        var frete = _sut.Calcular(valorPedido: 250m, pesoKg: 3);

        Assert.Equal(0m, frete);
    }

    [Theory]
    [InlineData(100, 1, 15)]   // base
    [InlineData(100, 5, 25)]   // base + 2,50 por kg acima de 1
    [InlineData(199.99, 1, 15)]
    public void Pedido_abaixo_do_minimo_paga_por_peso(decimal valor, int peso, decimal esperado)
    {
        Assert.Equal(esperado, _sut.Calcular(valor, peso));
    }

    [Fact]
    public void Peso_invalido_lanca_excecao()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => _sut.Calcular(100m, 0));
    }
}

// Implementação escrita depois dos testes
public class CalculadoraFrete
{
    private const decimal ValorFreteGratis = 200m;
    private const decimal Base = 15m;
    private const decimal PorKgAdicional = 2.5m;

    public decimal Calcular(decimal valorPedido, int pesoKg)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(pesoKg);
        if (valorPedido >= ValorFreteGratis) return 0m;
        return Base + (pesoKg - 1) * PorKgAdicional;
    }
}`,
        },
        callout: {
          type: "tip",
          title: "Nomeie testes como especificações",
          text: "Um nome como Pedido_acima_de_200_reais_tem_frete_gratis documenta a regra de negócio. Quando ele falhar no CI, qualquer pessoa entende o que quebrou sem abrir o código.",
        },
      },
      {
        id: "integracao",
        title: "3. Testes de integração de API com WebApplicationFactory",
        content: [
          "Testes de unidade não pegam erros de roteamento, serialização, validação de modelo ou configuração de injeção de dependência. Para isso, o ASP.NET Core oferece o WebApplicationFactory, que sobe a aplicação inteira em memória e permite fazer requisições HTTP reais contra ela.",
          "Para o banco de dados, prefiro usar uma instância real em contêiner (com a biblioteca Testcontainers) em vez do provedor em memória do EF Core, que não se comporta como um banco relacional de verdade em constraints e transações.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "PedidosApiTests.cs",
          code: `public class PedidosApiTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Post_pedido_sem_itens_retorna_400()
    {
        var client = factory.CreateClient();

        var resposta = await client.PostAsJsonAsync("/api/pedidos",
            new { clienteId = Guid.NewGuid(), itens = Array.Empty<object>() });

        Assert.Equal(HttpStatusCode.BadRequest, resposta.StatusCode);
    }
}`,
        },
      },
      {
        id: "javascript",
        title: "4. E no JavaScript?",
        content: [
          "Os mesmos princípios valem no front-end e no Node.js. Vitest e Jest são as ferramentas mais comuns para testes de unidade; Testing Library para testar componentes do ponto de vista do usuário; Playwright ou Cypress para testes de ponta a ponta.",
          "Funções puras, como formatadores, validações e cálculos, são as mais baratas de testar e muitas vezes as que mais escondem bugs. Comece por elas.",
        ],
        codeBlock: {
          language: "javascript",
          filename: "formatarMoeda.test.js",
          code: `import { describe, it, expect } from "vitest"
import { formatarMoeda } from "./formatarMoeda"

describe("formatarMoeda", () => {
  it("formata valores em reais", () => {
    // Intl usa espaço não separável entre R$ e o número
    expect(formatarMoeda(1234.5)).toBe("R$\\u00a01.234,50")
  })

  it("trata zero", () => {
    expect(formatarMoeda(0)).toBe("R$\\u00a00,00")
  })

  it("rejeita valores que não são números", () => {
    expect(() => formatarMoeda("abc")).toThrow(TypeError)
  })
})`,
        },
      },
      {
        id: "o-que-nao-testar",
        title: "5. O que não testar (ou testar menos)",
        content: [
          "Código do framework e de bibliotecas: você não precisa testar se o EF Core salva no banco ou se o React renderiza um div. Teste o seu código, não o dos outros.",
          "Getters, setters e DTOs sem lógica: esses testes só aumentam a cobertura e o tempo de manutenção, sem pegar bugs reais.",
          "Detalhes de implementação: testes que verificam se um método privado foi chamado ou quantas vezes um mock foi invocado quebram em qualquer refatoração, mesmo quando o comportamento continua correto. Teste o comportamento observável, ou seja, entradas e saídas.",
          "Cobertura é um bom indicador de onde faltam testes, mas é um péssimo objetivo. 100% de cobertura com asserts fracos dá falsa segurança; 70% bem distribuídos nas regras críticas costuma valer muito mais.",
        ],
        callout: {
          type: "warning",
          title: "Teste frágil é pior que nenhum teste",
          text: "Um teste que falha aleatoriamente ensina o time a ignorar o CI vermelho. Quando encontrar um teste instável, corrija ou remova; nunca normalize o \"roda de novo que passa\".",
        },
      },
    ],
    conclusion: "Uma boa estratégia de testes é uma decisão de custo-benefício: muitos testes de unidade rápidos para as regras de negócio, testes de integração para as fronteiras com o mundo real e poucos testes de ponta a ponta para os fluxos que não podem quebrar. TDD ajuda a desenhar código mais simples e testável, e saber o que não testar é tão importante quanto saber o que testar. O objetivo final não é um número de cobertura, é poder fazer deploy com confiança.",
    references: [
      {
        title: "Unit testing best practices for .NET",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-best-practices",
      },
      {
        title: "Integration tests in ASP.NET Core",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-9.0",
      },
      {
        title: "The Practical Test Pyramid",
        source: "martinfowler.com (Ham Vocke)",
        url: "https://martinfowler.com/articles/practical-test-pyramid.html",
      },
      {
        title: "Testes automatizados: como melhorar qualidade e confiabilidade do seu software",
        source: "Alura",
        url: "https://www.alura.com.br/artigos/testes-automatizados",
      },
      {
        title: "Fundamentos dos Testes de Unidade",
        source: "balta.io",
        url: "https://blog.balta.io/fundamentos-dos-testes-de-unidade/",
      },
      {
        title: "C# - Realizando Testes Unitários com XUnit",
        source: "Macoratti.net",
        url: "https://macoratti.net/19/09/cshp_unitest1.htm",
      },
      {
        title: "Vitest: Getting Started",
        source: "Vitest",
        url: "https://vitest.dev/guide/",
      },
    ],
  },
}
