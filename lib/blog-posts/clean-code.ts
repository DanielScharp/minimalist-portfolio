import type { BlogPost } from "@/lib/portfolio-data"
import { author } from "./author"

export const cleanCodePost: BlogPost = {
  title: "Clean Code na prática: nomes, funções pequenas e responsabilidade única em C#",
  category: "Boas práticas",
  date: "2026-12-15 18:00:00",
  image: "/blog/clean-code.svg",
  excerpt: "Clean Code não é estética: é reduzir o custo de ler e mudar o código. Veja, com um antes e depois em C#, como nomes claros, funções pequenas e responsabilidade única transformam um método confuso em algo que qualquer pessoa do time entende.",
  tags: ["Clean Code", "C#", ".NET", "Refatoração", "Boas práticas"],
  slug: "clean-code-na-pratica-csharp",
  author,
  content: {
    intro: "Código é lido muito mais vezes do que é escrito. Cada minuto que alguém gasta tentando entender o que uma função faz é um minuto que não está sendo usado para entregar valor. É por isso que Clean Code, termo popularizado por Robert C. Martin no livro de mesmo nome, não é uma questão de gosto: é uma forma de reduzir o custo de manutenção. Neste post eu pego um método típico de projeto real, daqueles que crescem um if de cada vez, e refatoro passo a passo aplicando três ideias que fazem mais diferença no dia a dia: bons nomes, funções pequenas e responsabilidade única.",
    sections: [
      {
        id: "o-ponto-de-partida",
        title: "1. O ponto de partida: um método que faz tudo",
        content: [
          "O código abaixo funciona. Ele calcula o total de um pedido, aplica desconto, valida estoque e ainda envia e-mail. O problema não é que ele esteja errado, é que para mudar qualquer regra você precisa entender todas as outras.",
          "Repare nos sinais clássicos: nomes de uma letra, números mágicos (0.1, 500), comentários explicando o que o código deveria dizer sozinho, ifs aninhados e várias responsabilidades misturadas no mesmo lugar.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "PedidoService.cs (antes)",
          code: `public decimal Proc(Pedido p, bool f)
{
    decimal t = 0;
    foreach (var i in p.Itens)
    {
        // verifica estoque
        if (i.Qtd > _db.Produtos.Find(i.ProdutoId).Estoque)
            throw new Exception("erro");
        t += i.Preco * i.Qtd;
    }
    // desconto
    if (f)
    {
        if (t > 500)
            t = t - (t * 0.1m);
    }
    _email.Enviar(p.Cliente.Email, "Pedido recebido", "Total: " + t);
    return t;
}`,
        },
        callout: {
          type: "warning",
          title: "O custo escondido",
          text: "Para descobrir o que significa o parâmetro f, quem lê precisa abrir quem chama o método. Para mudar a regra de desconto, precisa tomar cuidado para não quebrar o envio de e-mail. Esse acoplamento é o que torna um sistema caro de evoluir.",
        },
      },
      {
        id: "nomes",
        title: "2. Nomes que revelam a intenção",
        content: [
          "O primeiro passo, e o mais barato, é renomear. Um bom nome responde a três perguntas: por que isso existe, o que faz e como é usado. Se você precisa de um comentário para explicar uma variável, o nome dela provavelmente está errado.",
          "Algumas regras que sigo: métodos com verbos (CalcularTotal, ValidarEstoque), booleanos como perguntas (ehClienteVip, possuiDesconto), nada de abreviações que só você entende e constantes nomeadas no lugar de números mágicos. No C#, siga também as convenções oficiais da Microsoft: PascalCase para tipos e membros públicos, camelCase para parâmetros e variáveis locais e prefixo _ para campos privados.",
          "Um parâmetro booleano como o f do exemplo é um caso especial: ele quase sempre indica que o método faz duas coisas. Em vez de renomeá-lo, muitas vezes é melhor eliminá-lo.",
        ],
        callout: {
          type: "tip",
          title: "Use o IDE a seu favor",
          text: "Renomear com F2 no VS Code ou Ctrl+R, Ctrl+R no Visual Studio atualiza todas as referências com segurança. Renomear é a refatoração mais segura que existe, então não deixe para depois.",
        },
      },
      {
        id: "funcoes-pequenas",
        title: "3. Funções pequenas, com um único nível de abstração",
        content: [
          "Uma função deve fazer uma coisa, fazê-la bem e fazer apenas ela. Um jeito prático de checar isso é ler o corpo do método em voz alta: se você precisa usar a palavra \"e\" para descrevê-lo, ele provavelmente faz coisas demais.",
          "Outra regra útil é manter um único nível de abstração por função. O método principal deve contar a história em alto nível (validar, calcular, aplicar desconto, notificar), e os detalhes de cada passo ficam em métodos menores. Assim quem lê escolhe até onde quer descer.",
          "Guard clauses também ajudam muito: em vez de aninhar ifs, trate os casos inválidos logo no começo e retorne ou lance a exceção. O caminho feliz fica sem indentação e fácil de seguir.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "PedidoService.cs (depois)",
          code: `public class PedidoService
{
    private const decimal ValorMinimoParaDesconto = 500m;
    private const decimal PercentualDescontoVip = 0.10m;

    private readonly IEstoqueService _estoque;
    private readonly INotificacaoService _notificacao;

    public PedidoService(IEstoqueService estoque, INotificacaoService notificacao)
    {
        _estoque = estoque;
        _notificacao = notificacao;
    }

    public decimal FinalizarPedido(Pedido pedido)
    {
        _estoque.GarantirDisponibilidade(pedido.Itens);

        var total = CalcularSubtotal(pedido);
        total = AplicarDescontoVip(pedido.Cliente, total);

        _notificacao.PedidoRecebido(pedido.Cliente, total);
        return total;
    }

    private static decimal CalcularSubtotal(Pedido pedido) =>
        pedido.Itens.Sum(item => item.PrecoUnitario * item.Quantidade);

    private static decimal AplicarDescontoVip(Cliente cliente, decimal total)
    {
        if (!cliente.EhVip || total <= ValorMinimoParaDesconto)
            return total;

        return total * (1 - PercentualDescontoVip);
    }
}`,
        },
      },
      {
        id: "responsabilidade-unica",
        title: "4. Responsabilidade única: cada classe com um motivo para mudar",
        content: [
          "Na versão refatorada, verificar estoque e enviar notificações saíram da classe. O PedidoService agora orquestra o fluxo, mas não sabe como o estoque é consultado nem se a notificação vai por e-mail, SMS ou fila. Esse é o Princípio da Responsabilidade Única: uma classe deve ter apenas um motivo para mudar.",
          "Na prática, isso significa que, quando o time de marketing pedir para trocar o texto do e-mail, você mexe em uma classe de notificação, e não no cálculo de pedido. Menos arquivos tocados por mudança significa menos risco de regressão e code reviews mais simples.",
          "Outro ganho direto é a testabilidade. Como as dependências chegam pelo construtor como interfaces, dá para testar a regra de desconto sem banco de dados e sem servidor de e-mail.",
        ],
        callout: {
          type: "info",
          title: "Não confunda com \"classe pequena\"",
          text: "Responsabilidade única não quer dizer um método por classe. Quer dizer coesão: tudo o que está na classe muda pelo mesmo motivo. Fragmentar demais também prejudica a leitura.",
        },
      },
      {
        id: "comentarios-e-excecoes",
        title: "5. Comentários e tratamento de erros",
        content: [
          "Comentários não são proibidos, mas devem explicar o porquê, nunca o quê. Um comentário dizendo \"verifica estoque\" em cima de um if é ruído; um comentário explicando que o limite de 500 reais vem de uma exigência contratual é informação valiosa que o código não consegue expressar.",
          "No tratamento de erros, evite lançar Exception genérica com mensagens como \"erro\". Crie exceções de domínio com nomes claros (EstoqueInsuficienteException) e mensagens que ajudem quem estiver investigando um log às três da manhã. E nunca engula exceções com um catch vazio.",
        ],
      },
      {
        id: "como-aplicar",
        title: "6. Como aplicar isso em um projeto que já existe",
        content: [
          "Ninguém reescreve um sistema inteiro para deixá-lo limpo, e nem deveria. A estratégia que funciona é a regra do escoteiro: deixe o código um pouco melhor do que encontrou. Mexeu em um método para corrigir um bug? Renomeie uma variável, extraia uma função, remova um comentário obsoleto.",
          "Antes de refatorar algo crítico, garanta que existe pelo menos um teste cobrindo o comportamento atual. Refatoração, por definição, muda a estrutura sem mudar o comportamento, e o teste é o que prova isso.",
          "Por fim, automatize o que dá para automatizar: um arquivo .editorconfig com as convenções do time e os analisadores do .NET habilitados no build pegam boa parte dos problemas de estilo antes mesmo do code review.",
        ],
        callout: {
          type: "tip",
          title: "Dica para entrevistas",
          text: "Quando perguntarem sobre Clean Code, fuja da definição decorada. Conte um caso concreto: qual era o problema, o que você mudou e qual foi o ganho (menos bugs, review mais rápido, onboarding mais fácil). Isso mostra que você aplica, não só conhece.",
        },
      },
    ],
    conclusion: "Clean Code é menos sobre seguir regras e mais sobre empatia com quem vai ler o código depois, que muitas vezes é você mesmo daqui a seis meses. Nomes que revelam intenção, funções pequenas com um único nível de abstração e classes com uma responsabilidade clara já resolvem a maior parte dos problemas que vejo em code reviews. Comece pequeno, refatore com testes e trate legibilidade como requisito, não como luxo.",
    references: [
      {
        title: "Clean Code: definição, exemplos e casos de uso",
        source: "Alura",
        url: "https://www.alura.com.br/artigos/o-que-e-clean-code",
      },
      {
        title: "Clean Code - Guia e Exemplos com C#",
        source: "balta.io",
        url: "https://balta.io/articles/clean-code",
      },
      {
        title: "C# - Clean Code",
        source: "Macoratti.net",
        url: "https://www.macoratti.net/20/10/c_cleancode1.htm",
      },
      {
        title: "C# - 7 dicas para escrever um código mais legível",
        source: "Macoratti.net",
        url: "https://macoratti.net/22/07/c_codelegib1.htm",
      },
      {
        title: "C# identifier naming rules and conventions",
        source: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/identifier-names",
      },
    ],
  },
}
