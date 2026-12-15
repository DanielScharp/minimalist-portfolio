import type { BlogPost } from "@/lib/portfolio-data"
import { author } from "./author"

export const solidPost: BlogPost = {
  title: "SOLID sem decoreba: o problema real que cada princípio resolve",
  category: "Arquitetura",
  date: "2023-05-09 09:00:00",
  image: "/blog/solid.svg",
  excerpt: "Todo mundo sabe recitar o que significa cada letra do SOLID. Poucos conseguem explicar qual dor cada princípio resolve. Aqui vai um exemplo concreto em C# para cada um, com o sintoma, a correção e quando não vale a pena aplicar.",
  tags: ["SOLID", "C#", ".NET", "Orientação a Objetos", "Arquitetura", "Boas práticas"],
  slug: "solid-sem-decoreba-csharp",
  author,
  content: {
    intro: "SOLID é provavelmente a pergunta mais comum em entrevistas para vagas de back-end .NET e Java. E é também onde muita gente tropeça: decora as cinco definições, mas não consegue dar um exemplo do mundo real. O acrônimo reúne princípios que Robert C. Martin consolidou no início dos anos 2000 (o nome SOLID foi sugerido por Michael Feathers), e todos eles giram em torno da mesma ideia: organizar o código para que mudanças sejam baratas e localizadas. Neste post, em vez de definições, cada princípio aparece como resposta a um problema concreto.",
    sections: [
      {
        id: "srp",
        title: "1. S: Single Responsibility (Responsabilidade Única)",
        content: [
          "O sintoma: uma classe RelatorioService que busca dados no banco, calcula indicadores, gera o PDF e envia por e-mail. Quando o layout do PDF muda, você corre o risco de quebrar o cálculo. Quando o provedor de e-mail muda, a mesma classe é alterada de novo.",
          "O princípio diz que uma classe deve ter um único motivo para mudar, ou seja, deve responder a um único ator do negócio. A correção é separar: um repositório para os dados, um calculador de indicadores, um gerador de PDF e um serviço de envio. Cada um muda por um motivo diferente, e cada um pode ser testado isoladamente.",
        ],
        callout: {
          type: "tip",
          title: "Pergunta de checagem",
          text: "Quem pediria uma mudança nesta classe? Se a resposta for \"o financeiro, o marketing e a infraestrutura\", ela tem responsabilidades demais.",
        },
      },
      {
        id: "ocp",
        title: "2. O: Open/Closed (Aberto/Fechado)",
        content: [
          "O sintoma: um switch gigante sobre o tipo de frete. Cada nova transportadora exige abrir a mesma classe, adicionar um case e torcer para não quebrar os outros.",
          "O princípio, formulado originalmente por Bertrand Meyer, diz que o código deve estar aberto para extensão e fechado para modificação. Na prática, você introduz uma abstração e cada variação vira uma implementação nova. Adicionar uma transportadora passa a ser criar uma classe, não editar uma que já funciona.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "Frete.cs",
          code: `public interface ICalculadoraFrete
{
    string Transportadora { get; }
    decimal Calcular(Pedido pedido);
}

public class FreteCorreios : ICalculadoraFrete
{
    public string Transportadora => "correios";
    public decimal Calcular(Pedido pedido) => 15m + pedido.PesoKg * 2.5m;
}

public class FreteExpresso : ICalculadoraFrete
{
    public string Transportadora => "expresso";
    public decimal Calcular(Pedido pedido) => 30m + pedido.PesoKg * 4m;
}

// Nova transportadora = nova classe. Este serviço não muda.
public class FreteService(IEnumerable<ICalculadoraFrete> calculadoras)
{
    public decimal Calcular(string transportadora, Pedido pedido) =>
        calculadoras.Single(c => c.Transportadora == transportadora)
                    .Calcular(pedido);
}`,
        },
      },
      {
        id: "lsp",
        title: "3. L: Liskov Substitution (Substituição de Liskov)",
        content: [
          "O sintoma: uma classe ContaPoupanca herda de Conta, mas sobrescreve o método Transferir para lançar NotSupportedException. Qualquer código que recebe uma Conta e chama Transferir agora pode explodir dependendo do objeto que chegar.",
          "O princípio, de Barbara Liskov, diz que um subtipo deve poder substituir o tipo base sem quebrar o comportamento esperado. Se a subclasse precisa desligar algo da classe pai, a herança está errada. A correção normalmente é reorganizar as abstrações: separar uma interface ITransferivel e só implementá-la nas contas que de fato transferem.",
          "O exemplo clássico é o do quadrado que herda de retângulo: matematicamente faz sentido, mas alterar a largura de um quadrado muda também a altura, o que viola a expectativa de quem usa um retângulo.",
        ],
        callout: {
          type: "warning",
          title: "Sinal de alerta",
          text: "Método sobrescrito que lança NotImplementedException ou NotSupportedException, ou código cheio de \"if (obj is TipoEspecifico)\", quase sempre indica violação de Liskov.",
        },
      },
      {
        id: "isp",
        title: "4. I: Interface Segregation (Segregação de Interfaces)",
        content: [
          "O sintoma: uma interface IRepositorio com 20 métodos, e uma classe que só precisa ler dados sendo obrigada a implementar Excluir, Atualizar e mais uma dúzia de métodos com throw.",
          "O princípio diz que nenhum cliente deve depender de métodos que não usa. Interfaces menores e focadas (ILeitorDeProdutos, IGravadorDeProdutos) deixam claro o que cada consumidor precisa e facilitam a criação de mocks nos testes.",
        ],
      },
      {
        id: "dip",
        title: "5. D: Dependency Inversion (Inversão de Dependência)",
        content: [
          "O sintoma: o serviço de pedidos faz new SqlConnection e new SmtpClient direto no código. Para testar a regra de negócio, você precisa de um banco e de um servidor de e-mail. Para trocar de banco, precisa mexer na regra de negócio.",
          "O princípio diz que módulos de alto nível não devem depender de módulos de baixo nível; ambos devem depender de abstrações. A regra de negócio define a interface de que precisa, e a infraestrutura a implementa. No ASP.NET Core, o contêiner de injeção de dependência nativo faz a ligação entre os dois.",
          "Inversão de dependência (o princípio) e injeção de dependência (a técnica) são coisas diferentes, e entrevistadores gostam de perguntar isso. A injeção é a forma mais comum de aplicar a inversão.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "Program.cs",
          code: `// A regra de negócio depende só da abstração
public interface IPedidoRepository
{
    Task<Pedido?> ObterPorIdAsync(Guid id);
    Task SalvarAsync(Pedido pedido);
}

// A infraestrutura implementa
public class PedidoRepositoryEf(AppDbContext db) : IPedidoRepository
{
    public Task<Pedido?> ObterPorIdAsync(Guid id) =>
        db.Pedidos.FirstOrDefaultAsync(p => p.Id == id);

    public async Task SalvarAsync(Pedido pedido)
    {
        db.Pedidos.Update(pedido);
        await db.SaveChangesAsync();
    }
}

// O contêiner de DI faz a ligação
builder.Services.AddScoped<IPedidoRepository, PedidoRepositoryEf>();
builder.Services.AddScoped<ICalculadoraFrete, FreteCorreios>();
builder.Services.AddScoped<ICalculadoraFrete, FreteExpresso>();
builder.Services.AddScoped<FreteService>();`,
        },
      },
      {
        id: "quando-nao-aplicar",
        title: "6. Quando não aplicar (ou aplicar com moderação)",
        content: [
          "SOLID é ferramenta, não objetivo. Criar uma interface para cada classe, mesmo quando só vai existir uma implementação e ela nunca será mockada, adiciona arquivos e indireção sem benefício. Um CRUD simples não precisa de cinco camadas de abstração.",
          "A regra que uso é esperar a dor aparecer, ou pelo menos ter um motivo concreto: um segundo caso de uso, uma necessidade de teste, uma integração que pode mudar. Aplicar os princípios no momento certo é o que diferencia maturidade de over-engineering.",
        ],
        callout: {
          type: "tip",
          title: "Como responder em entrevista",
          text: "Escolha um princípio e conte a história completa: o código que você encontrou, o problema que ele causava, como refatorou e o que melhorou. Uma história bem contada vale mais do que cinco definições recitadas.",
        },
      },
    ],
    conclusion: "Os cinco princípios do SOLID atacam a mesma coisa por ângulos diferentes: acoplamento que torna mudanças caras e arriscadas. Responsabilidade única organiza motivos de mudança, aberto/fechado permite crescer sem editar o que funciona, Liskov garante heranças honestas, segregação de interfaces evita dependências inúteis e inversão de dependência protege a regra de negócio da infraestrutura. Entender a dor que cada um resolve é o que permite aplicá-los com bom senso.",
    references: [
      {
        title: "SOLID: o que é e quais os 5 princípios da Programação Orientada a Objetos (POO)",
        source: "Alura",
        url: "https://www.alura.com.br/artigos/solid",
      },
      {
        title: "SOLID",
        source: "balta.io",
        url: "https://balta.io/articles/solid",
      },
      {
        title: "Dependency Inversion Principle",
        source: "balta.io",
        url: "https://balta.io/articles/dependency-inversion-principle",
      },
      {
        title: ".NET - Apresentando os princípios SOLID",
        source: "Macoratti.net",
        url: "https://www.macoratti.net/15/02/vda020215.htm",
      },
      {
        title: "Architectural principles",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles",
      },
    ],
  },
}
