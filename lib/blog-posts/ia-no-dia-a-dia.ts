import type { BlogPost } from "@/lib/portfolio-data"
import { author } from "./author"

export const iaNoDiaADiaPost: BlogPost = {
  title: "Como uso IA no meu dia a dia como dev: onde acelera, onde erra e como revisar o código gerado",
  category: "Inteligência Artificial",
  date: "2026-06-09 09:00:00",
  image: "/blog/ia-no-dia-a-dia.svg",
  excerpt: "Assistentes de IA já fazem parte do fluxo de trabalho da maioria dos devs, mas usar bem é diferente de só usar. Um guia prático sobre onde a IA realmente economiza tempo, os erros mais comuns que ela comete e o checklist que aplico antes de aceitar qualquer código gerado.",
  tags: ["IA", "Produtividade", "GitHub Copilot", "Code Review", "Segurança"],
  slug: "como-uso-ia-no-dia-a-dia-como-dev",
  author,
  content: {
    intro: "Ferramentas de IA para programação deixaram de ser novidade. Na pesquisa de 2025 do Stack Overflow, 84% dos respondentes disseram usar ou planejar usar IA no desenvolvimento, e cerca de metade dos desenvolvedores profissionais usa essas ferramentas todos os dias. A mesma pesquisa mostra o outro lado: mais gente desconfia da precisão das respostas do que confia, e a maior frustração citada são soluções \"quase certas, mas não totalmente\". Esse é o ponto deste post. A IA é uma ferramenta poderosa, mas a responsabilidade pelo código que vai para produção continua sendo de quem faz o commit. Aqui está como eu divido o trabalho com ela.",
    sections: [
      {
        id: "onde-acelera",
        title: "1. Onde a IA realmente acelera",
        content: [
          "Código repetitivo e de estrutura previsível: DTOs, mapeamentos, validações, configurações de injeção de dependência, migrations simples. São tarefas em que eu sei exatamente o que quero e só preciso digitar menos.",
          "Testes: pedir os casos de borda de uma função costuma revelar cenários que eu não tinha considerado. A IA é boa em sugerir o que testar; eu continuo decidindo o que vale a pena manter.",
          "Entender código desconhecido: colar um trecho legado ou uma regex enorme e pedir uma explicação linha a linha economiza muito tempo, principalmente em projetos novos ou em linguagens que uso menos.",
          "Primeiro rascunho de documentação, mensagens de commit, descrições de pull request e scripts pontuais (um script de migração de dados, um comando de shell mais elaborado).",
        ],
        callout: {
          type: "tip",
          title: "Contexto é tudo",
          text: "A qualidade da resposta acompanha a qualidade do contexto. Diga a versão do framework, os padrões do projeto, o que já foi tentado e o que não pode mudar. Um prompt vago gera código genérico.",
        },
      },
      {
        id: "onde-erra",
        title: "2. Onde a IA erra com frequência",
        content: [
          "APIs inventadas ou desatualizadas: métodos que não existem, parâmetros de versões antigas da biblioteca, pacotes NuGet ou npm com nomes plausíveis que nunca foram publicados. Este último é perigoso, porque alguém pode registrar esse nome com código malicioso.",
          "Segurança: concatenação de strings em SQL, segredos escritos direto no código, validação de entrada ausente, CORS liberado para qualquer origem \"só para funcionar\".",
          "Regras de negócio: a IA não conhece as decisões do seu time nem o motivo de aquele if estranho existir. Ela tende a \"simplificar\" justamente o que era intencional.",
          "Excesso de confiança: o código vem bem formatado, com comentários e nomes bonitos, o que dá uma falsa sensação de qualidade. Parecer correto não é o mesmo que estar correto.",
        ],
        codeBlock: {
          language: "csharp",
          filename: "UsuarioRepository.cs",
          code: `// Sugestão típica de IA: funciona no teste manual... e é vulnerável
public async Task<Usuario?> BuscarPorEmail(string email)
{
    var sql = $"SELECT * FROM Usuarios WHERE Email = '{email}'";
    return await _conn.QueryFirstOrDefaultAsync<Usuario>(sql);
}
// email = "x' OR '1'='1" retorna o primeiro usuário da tabela

// Versão revisada: parâmetro, colunas explícitas e cancelamento
public Task<Usuario?> BuscarPorEmailAsync(string email, CancellationToken ct) =>
    _conn.QueryFirstOrDefaultAsync<Usuario>(new CommandDefinition(
        "SELECT Id, Nome, Email FROM Usuarios WHERE Email = @email",
        new { email },
        cancellationToken: ct));`,
        },
      },
      {
        id: "checklist",
        title: "3. Meu checklist antes de aceitar código gerado",
        content: [
          "Eu entendo cada linha? Se não consigo explicar o que o código faz em um code review, ele não entra. Essa é a regra mais importante.",
          "As APIs existem na versão que o projeto usa? Confiro na documentação oficial qualquer método ou pacote que eu não conheça.",
          "Tem teste? Código gerado passa pelos mesmos testes que qualquer outro. Muitas vezes escrevo o teste antes e peço a implementação, o que funciona como uma especificação objetiva.",
          "Segurança: entradas validadas, consultas parametrizadas, nenhum segredo no código, permissões mínimas.",
          "Segue os padrões do projeto? Nomes, estrutura de pastas, tratamento de erros e logging devem parecer escritos pelo time, não colados de outro lugar.",
        ],
        callout: {
          type: "warning",
          title: "Cuidado com dados sensíveis",
          text: "Antes de colar código, logs ou dados em uma ferramenta de IA, verifique a política da empresa e as configurações da ferramenta. Credenciais, dados de clientes e código proprietário podem ter restrições contratuais ou legais (como a LGPD).",
        },
      },
      {
        id: "prompts",
        title: "4. Como escrevo prompts que funcionam",
        content: [
          "Trato o prompt como uma especificação para um colega competente que acabou de entrar no projeto: contexto, objetivo, restrições e formato esperado. Peço também que a IA liste suposições e dúvidas antes de gerar o código, o que evita respostas confiantes sobre requisitos que eu não informei.",
          "Para tarefas maiores, divido em passos: primeiro o desenho da solução, depois a implementação de cada parte, depois os testes. Revisar pedaços pequenos é muito mais eficaz do que revisar um bloco de 300 linhas de uma vez.",
        ],
        codeBlock: {
          language: "markdown",
          filename: "prompt.md",
          code: `Contexto: API ASP.NET Core 8, EF Core, SQL Server. Usamos
Result<T> para erros de negócio (sem exceções) e FluentValidation.

Tarefa: criar o endpoint POST /pedidos/{id}/cancelar.

Regras:
- Só pedidos com status Pendente ou Pago podem ser cancelados
- Pedido Pago gera um registro de Estorno
- Retornar 404 se o pedido não existir, 422 se a regra falhar

Antes de escrever o código, liste as suposições que você está
fazendo. Depois gere o handler e os testes xUnit dos casos de borda.`,
        },
      },
      {
        id: "carreira",
        title: "5. IA e carreira: o que muda para quem está crescendo",
        content: [
          "A IA reduz o custo de escrever código, o que aumenta o valor relativo de tudo que vem em volta: entender o problema de negócio, desenhar a solução, revisar, testar, operar em produção e comunicar decisões. São exatamente as habilidades que separam um dev júnior de um sênior.",
          "Para quem está começando, o risco é usar a IA como atalho para não aprender os fundamentos. Uma prática que recomendo é tentar resolver primeiro e usar a IA para revisar sua solução, ou pedir que ela explique o porquê de cada escolha. Assim a ferramenta acelera o aprendizado em vez de substituí-lo.",
        ],
        callout: {
          type: "info",
          title: "Em entrevistas",
          text: "É cada vez mais comum perguntarem como você usa IA. Uma boa resposta mostra critério: onde você usa, onde não usa, como valida o resultado e um exemplo de erro da IA que você pegou na revisão.",
        },
      },
    ],
    conclusion: "Usar IA bem é parecido com trabalhar com um estagiário muito rápido e muito confiante: ele produz bastante, mas tudo precisa de revisão e a responsabilidade final é sua. Use a IA para o repetitivo, para explorar alternativas e para entender código novo. Mantenha o senso crítico em segurança, regras de negócio e APIs que você não conhece. E nunca faça commit de algo que você não saberia explicar.",
    references: [
      {
        title: "Stack Overflow Developer Survey 2025: AI",
        source: "Stack Overflow",
        url: "https://survey.stackoverflow.co/2025/ai",
      },
      {
        title: "Best practices for using GitHub Copilot",
        source: "GitHub Docs",
        url: "https://docs.github.com/en/copilot/get-started/best-practices",
      },
      {
        title: "OWASP Top 10 for LLM Applications",
        source: "OWASP Gen AI Security Project",
        url: "https://genai.owasp.org/llm-top-10/",
      },
      {
        title: "IA para Dev: como fazer da tecnologia uma aliada para produtividade",
        source: "Alura",
        url: "https://www.alura.com.br/artigos/ia-para-dev",
      },
      {
        title: "Como usar IA para revisar código: guia completo de code review",
        source: "Alura",
        url: "https://www.alura.com.br/artigos/como-usar-ia-para-revisar-codigo",
      },
      {
        title: "Como fazer o Claude escrever código de qualidade em .NET",
        source: "balta.io",
        url: "https://balta.io/articles/como-fazer-o-claude-escrever-codigo-de-qualidade-em-dotnet",
      },
      {
        title: "Claude Code - Boas práticas com Agentes de IA",
        source: "Macoratti.net",
        url: "https://macoratti.net/26/05/claudcode_bestpracticesagentic1.htm",
      },
    ],
  },
}
