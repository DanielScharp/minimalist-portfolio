// Labash, segunda versão vestida com a marca (revisão 4): mesma proposta comercial da revisão 3
// (valores, prazos, condições e opcionais), com a narrativa reescrita e o conteúdo reorganizado.
import { PAGAMENTOS, type Item } from './regras'
import { EMPRESA } from './padrao'
import type { Orcamento } from './tipos'

const ITENS: Item[] = [
  { id: 'site', nome: 'Site Institucional', descricao: 'Até 5 páginas: início, sobre, serviços, galeria e contato.', qtd: 1, preco: 4755, unidade: 'unico', opcional: false },
  { id: 'op-pagina', nome: 'Página adicional', descricao: 'Para quando o conteúdo pedir mais espaço além das cinco páginas do projeto.', qtd: 1, preco: 250, unidade: 'unico', opcional: true, quantidadeMaxima: 20 },
  { id: 'op-analise', nome: 'Análise inicial de comportamento', descricao: 'Depois de 30 dias de dados, um relatório de como os visitantes usam o site e um plano de melhorias.', qtd: 1, preco: 300, unidade: 'unico', opcional: true },
  { id: 'op-monit', nome: 'Monitoramento de comportamento', descricao: 'Mapas de calor, gravações de sessão e um relatório mensal com 3 a 5 sugestões de melhoria.', qtd: 1, preco: 150, unidade: 'mensal', opcional: true },
  { id: 'op-monit-mel', nome: 'Monitoramento + melhorias', descricao: 'O relatório mensal de comportamento e até 4 melhorias pequenas aplicadas por mês. Sai 23% mais barato que contratar o monitoramento (R$ 150) e o plano de melhorias (R$ 240) separados.', qtd: 1, preco: 300, unidade: 'mensal', opcional: true },
  { id: 'op-mel', nome: 'Plano mensal de melhorias', descricao: 'Até 4 melhorias pequenas por mês, sem monitoramento. Sai 25% mais barato que 4 melhorias avulsas pelo valor mínimo (4 × R$ 80).', qtd: 1, preco: 240, unidade: 'mensal', opcional: true },
  { id: 'op-avulsas', nome: 'Melhorias avulsas', descricao: 'Sem mensalidade: cada pedido é orçado quando surgir.', qtd: 1, preco: 80, unidade: 'minimo', opcional: true },
  { id: 'op-manut-ess', nome: 'Manutenção Essencial', descricao: 'Correção de vulnerabilidades, atualização de dependências e bibliotecas, renovação e monitoramento do certificado SSL, backup do banco de dados e monitoramento de disponibilidade (uptime).', qtd: 1, preco: 99, unidade: 'mensal', opcional: true },
]

export const LABASH_V2: Orcamento = {
  numero: '2026-0044',
  revisao: 4,
  titulo: 'Site institucional para Labash2',
  cliente: 'Labash',
  // Mesma data de emissão da revisão 3, para manter a validade em 03/01/2027.
  emitidoEm: '2026-12-19T15:00:00-03:00',
  validadeDias: 15,
  pagamento: PAGAMENTOS.p5050,
  descontoPct: 0,
  empresa: { ...EMPRESA, documento: '512.250.308-70' },
  itens: ITENS,
  marcaCliente: { tema: 'labash', nome: 'Labash', logo: '/orcamentos/marcas/labash.png', logoLargura: 839, logoAltura: 223 },
  blocos: [
    {
      tipo: 'capa',
      sobretitulo: 'Proposta comercial · Site institucional',
      titulo: 'Um site que se veste da {cliente}.',
      subtitulo: 'A Labash veste a marca dos clientes. Agora, a própria marca ganha uma presença digital à altura: um site que integra as seis frentes da agência, traduz o posicionamento em uma experiência consistente, valoriza a trajetória e aproxima novas marcas da equipe.',
    },
    {
      tipo: 'numeros',
      itens: [
        { t: '15 dias úteis', d: 'de desenvolvimento, a partir do recebimento dos materiais' },
        { t: '5 páginas', d: 'pensadas para a operação da Labash' },
        { t: '2 rodadas', d: 'de ajustes sobre o site pronto' },
        { t: 'Código próprio', d: 'sem construtor pago por mês' },
      ],
    },
    {
      tipo: 'pilares',
      sobretitulo: 'Antes de falar da minha entrega',
      titulo: 'O que eu entendi da Labash.',
      intro: 'Estudei o site, o posicionamento e a forma como vocês se comunicam. Cada observação virou uma decisão de projeto.',
      itens: [
        {
          t: 'Uma agência, seis especialidades.',
          d: 'Mídia, criação, social, dados, audiovisual e estratégia trabalham sob o mesmo teto, com o mesmo time e os mesmos dados.',
          r: 'Navegação que apresenta as seis frentes como uma operação integrada, e não como uma lista de serviços soltos.',
        },
        {
          t: 'Autoridade construída na prática.',
          d: 'Mais de 30 marcas atendidas, experiência em um setor exigente como a saúde e uma operação guiada por procedimento: QRH, IMR e acompanhamento diário.',
          r: 'Marcas atendidas, números e método ganham destaque em pontos estratégicos, como prova de credibilidade.',
        },
        {
          t: 'Tecnologia com identidade humana.',
          d: 'A posição sobre IA é clara: ela acelera processos, mas conceito e estratégia nascem de pessoas. A IA corre. O tato humano decide.',
          r: 'Esse posicionamento ganha espaço próprio no site, porque é um diferencial que merece ser visto.',
        },
        {
          t: 'Comunicação que aproxima.',
          d: 'Frases curtas, títulos com ponto final e um convite direto: conte o seu desafio, sem proposta de gaveta.',
          r: 'Textos diretos, títulos fortes e um caminho curto até o WhatsApp e o formulário, em todas as páginas.',
        },
      ],
      fecho: 'Generosidade no porquê. Rigor no como. É com esse mesmo critério que o site será construído.',
    },
    {
      tipo: 'solucao',
      sobretitulo: 'A solução',
      titulo: 'Cinco páginas. Uma operação.',
      intro: 'Cada página tem uma função clara na apresentação da agência: posicionar, dar confiança, explicar, provar e aproximar.',
      paginas: [
        { nome: 'Início', papel: 'Posicionar', texto: 'O posicionamento da Labash logo na chegada: proposta de valor, principais diferenciais e uma visão geral da operação.', conteudo: ['Proposta de valor', 'Diferenciais', 'Visão da operação'] },
        { nome: 'Sobre', papel: 'Dar confiança', texto: 'História, trajetória, equipe e a metodologia que sustenta a operação.', conteudo: ['Trajetória', 'Equipe', 'Metodologia'] },
        { nome: 'Serviços', papel: 'Explicar o todo', texto: 'As seis frentes de atuação apresentadas como partes de uma mesma operação, mostrando como se conectam.', conteudo: ['Seis frentes', 'Operação integrada'] },
        { nome: 'Galeria', papel: 'Provar', texto: 'Clientes, projetos e trabalhos relevantes reunidos para mostrar a experiência na prática.', conteudo: ['Clientes', 'Projetos', 'Trabalhos'] },
        { nome: 'Contato', papel: 'Aproximar', texto: 'Formulário, WhatsApp e canais digitais para transformar interesse em conversa.', conteudo: ['Formulário', 'WhatsApp', 'Redes sociais'] },
      ],
    },
    {
      tipo: 'etapas',
      sobretitulo: 'Processo',
      titulo: 'Plano de voo do projeto',
      intro: '15 dias úteis de desenvolvimento, contados a partir do recebimento dos materiais. Cada etapa termina com uma entrega clara.',
      itens: [
        { t: 'Briefing', d: 'Conversa para alinhar objetivos, público, conteúdo e prioridades.', r: 'Conteúdo e função de cada página definidos.' },
        { t: 'Direção visual e aprovação do layout', d: 'Apresento o layout da página inicial dentro da identidade da Labash.', r: 'Direção visual aprovada por vocês.' },
        { t: 'Desenvolvimento', d: 'Construo as cinco páginas, já adaptadas para celular, tablet e computador.', r: 'Site completo, pronto para revisão.' },
        { t: 'Validação e ajustes', d: 'Vocês revisam o site e eu aplico até duas rodadas de ajustes.', r: 'Versão final aprovada.' },
        { t: 'Publicação e orientação de uso', d: 'Publico o site no domínio e apresento como tudo funciona.', r: 'Site no ar e equipe orientada.' },
      ],
      nota: 'O cronograma depende do envio dos materiais e das aprovações de cada etapa.',
    },
    {
      tipo: 'entregaveis',
      sobretitulo: 'Escopo',
      titulo: 'O que está incluído.',
      intro: 'Além das cinco páginas, o projeto entrega a base para o site funcionar bem desde a publicação.',
      itens: [
        { t: 'Layout responsivo', d: 'O site se ajusta ao celular, ao tablet e ao computador.' },
        { t: 'SEO básico', d: 'Título e descrição de cada página e hierarquia de títulos organizada para os buscadores.' },
        { t: 'Formulário de contato', d: 'Quem visita o site envia uma mensagem para a equipe sem sair da página.' },
        { t: 'Otimização de velocidade', d: 'Imagens e código otimizados para as páginas abrirem rápido, inclusive no celular.' },
        { t: 'Aviso de cookies', d: 'Um aviso informa os visitantes sobre o uso de cookies. Ele apoia as boas práticas da LGPD, mas não substitui a política de privacidade nem uma análise jurídica.' },
        { t: 'Certificado de segurança (HTTPS)', d: 'Conexão protegida: o navegador identifica o site como seguro.' },
        { t: 'Botão de WhatsApp', d: 'Acesso direto à conversa com a equipe, em qualquer página.' },
        { t: 'Google Analytics', d: 'Integração para acompanhar visitas, páginas mais vistas e de onde vêm os visitantes.' },
        { t: 'Redes sociais', d: 'Links para os perfis da Labash.' },
        { t: 'Treinamento de uso', d: 'Uma apresentação do site publicado, de como acompanhar as visitas e de como pedir alterações.' },
      ],
    },
    {
      tipo: 'projetos',
      sobretitulo: 'Execução',
      titulo: 'Projetos selecionados.',
      intro: 'Sites com identidade própria, conteúdo claro e contato direto.',
      itens: [
        { t: 'Bocado Burger', d: 'Hamburgueria artesanal. Cardápio, pedidos pelo WhatsApp, reserva de mesas e horários.', url: 'https://bocado.danielscharp.com.br', img: '/orcamentos/projetos/bocado.jpg' },
        { t: 'Velluto Cucina Italiana', d: 'Restaurante italiano. História da casa, pratos assinatura, cardápio e reservas pelo WhatsApp.', url: 'https://velluto.danielscharp.com.br', img: '/orcamentos/projetos/velluto.jpg' },
        { t: 'Trama Agência de Moda', d: 'Agência de modelos. Casting aberto, campanhas, serviços para marcas e inscrição pelo WhatsApp.', url: 'https://trama.danielscharp.com.br', img: '/orcamentos/projetos/trama.jpg' },
      ],
      mais: { texto: 'Conheça outros trabalhos em danielscharp.com.br', url: 'https://danielscharp.com.br' },
    },
    {
      tipo: 'investimentoDestaque',
      sobretitulo: 'Investimento',
      titulo: 'Um site sob medida para a Labash.',
      rotulo: 'Desenvolvimento do site institucional',
      descricao: 'Inclui briefing, direção visual, as cinco páginas, tudo o que está listado no escopo, publicação e orientação de uso.',
      porque: 'Um investimento único em uma ferramenta que apresenta a agência como ela é: integrada, rigorosa e humana. E que encurta o caminho entre uma nova marca e a equipe da Labash.',
    },
    {
      tipo: 'adicionais',
      sobretitulo: 'Serviços complementares',
      titulo: 'Para ir além do projeto.',
      intro: 'Todos são opcionais. Vocês marcam o que quiserem na aprovação. Sem nenhuma escolha, a proposta cobre apenas o desenvolvimento do site.',
      grupos: [
        { titulo: 'Expansão do projeto', descricao: 'Pagamento único, somado ao projeto', ids: ['op-pagina', 'op-analise'] },
        { titulo: 'Acompanhamento e evolução', descricao: 'Mensalidades, cobradas à parte do projeto', ids: ['op-monit', 'op-monit-mel', 'op-mel', 'op-avulsas'] },
        { titulo: 'Manutenção e suporte', descricao: 'Mensalidade, cobrada à parte do projeto', ids: ['op-manut-ess'] },
      ],
      regras: 'Melhoria pequena é uma alteração de até 30 minutos em algo que já existe no site: textos, imagens, cores, botões, links ou o ajuste de uma seção. As melhorias não utilizadas no mês não acumulam.\nMudanças maiores, como nova página, nova seção, nova funcionalidade, integração ou mudança de layout, têm taxa adicional, mesmo nos planos mensais. O valor é combinado e aprovado por vocês antes de qualquer trabalho.',
    },
    {
      tipo: 'condicoes',
      titulo: 'Condições.',
      mostrarPagamento: false,
      itens: [
        'Proposta válida até {validade}.',
        'Prazo de 15 dias úteis, contado a partir do recebimento de todos os materiais.',
        'O cronograma depende do envio dos materiais e das aprovações de cada etapa.',
        'Duas rodadas de ajustes incluídas. Ajustes extras custam R$ 80 por hora.',
        'Demandas fora do escopo são orçadas separadamente.',
        'A publicação acontece após o pagamento final.',
      ],
    },
    {
      tipo: 'materiais',
      titulo: 'O que eu preciso de vocês.',
      intro: 'O prazo começa quando estes materiais chegam.',
      itens: ['Logotipo em boa resolução', 'Textos sobre a empresa e os serviços', 'Fotos do negócio, da equipe ou dos trabalhos', 'Links das redes sociais', 'Acesso ao domínio, ou a definição de um novo'],
    },
    {
      tipo: 'faq',
      sobretitulo: 'Dúvidas',
      titulo: 'Perguntas frequentes.',
      itens: [
        { t: 'A hospedagem está inclusa?', d: 'Não está inclusa no valor do projeto. A hospedagem pode ser contratada à parte ou junto com um plano de manutenção.' },
        { t: 'Quais são os custos depois da publicação?', d: 'O projeto é pago uma vez. Para manter o site no ar, há a renovação anual do domínio e a hospedagem. Os serviços mensais desta proposta são opcionais e só entram se vocês escolherem.' },
        { t: 'Vamos conseguir alterar o site depois?', d: 'Sim. Pequenas alterações podem entrar em um plano mensal de melhorias ou ser pedidas como melhorias avulsas. Fora disso, são cobradas por hora técnica.' },
        { t: 'Como funciona o suporte depois do site no ar?', d: 'Vocês podem contratar a Manutenção Essencial, que cuida de segurança, atualizações, certificado, backup e monitoramento de disponibilidade. Alterações de conteúdo ficam com os planos de melhorias ou com as melhorias avulsas.' },
        { t: 'E se ainda não tivermos domínio?', d: 'Eu ajudo a escolher e registrar. O domínio .com.br custa cerca de R$ 40 por ano.' },
        { t: 'Quando o prazo começa?', d: 'Quando todos os materiais da lista chegam. A partir daí, são 15 dias úteis de desenvolvimento, considerando as aprovações de cada etapa.' },
      ],
    },
    {
      tipo: 'aprovacao',
      titulo: 'Pronto para vestir a Labash.',
      texto: 'Escolha os serviços complementares e envie a sua aprovação. Depois da confirmação e do pagamento da entrada, o projeto começa.',
      detalhado: true,
      garantias: ['Escopo, prazo e valores definidos nesta proposta', '2 rodadas de ajustes incluídas', 'Publicação após a aprovação da versão final'],
    },
  ],
}
