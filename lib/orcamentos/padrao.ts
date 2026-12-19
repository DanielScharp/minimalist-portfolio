// Conteúdo do modelo "Proposta de site" (o mesmo da plataforma de orçamentos), reaproveitado pelos orçamentos estáticos.
import type { Item } from './regras'
import type { Bloco, Empresa, Projeto } from './tipos'

export const EMPRESA: Empresa = {
  nome: 'Daniel Scharp',
  razaoSocial: 'Daniel Scharp Desenvolvimento Web',
  documento: '',
  email: 'contato@danielscharp.com.br',
  telefone: '(11) 98188-9118',
  whatsapp: '5511981889118',
  cidade: 'São Paulo, SP',
  marca: '</>',
}

export const PORTFOLIO: Projeto[] = [
  { t: 'Velluto Cucina Italiana', d: 'Site de restaurante italiano com a história da casa, pratos assinatura, noites regionais, cardápio e reservas pelo WhatsApp.', url: 'https://velluto.danielscharp.com.br', img: '/orcamentos/projetos/velluto.jpg' },
  { t: 'Bocado Burger', d: 'Site de hamburgueria artesanal com cardápio, pedidos pelo WhatsApp, reserva de mesas e horários.', url: 'https://bocado.danielscharp.com.br', img: '/orcamentos/projetos/bocado.jpg' },
  { t: 'Ajô Veste', d: 'Vitrine de streetwear premium com a coleção, a história da marca e pedidos por Instagram e WhatsApp.', url: 'https://ajoveste.danielscharp.com.br', img: '/orcamentos/projetos/ajoveste.jpg' },
  { t: 'Trama Agência de Moda', d: 'Site de agência de modelos com casting aberto, campanhas, serviços para marcas, depoimentos e inscrição pelo WhatsApp.', url: 'https://trama.danielscharp.com.br', img: '/orcamentos/projetos/trama.jpg' },
  { t: 'Daniel Scharp', d: 'Portfólio e blog de desenvolvedor full-stack, com currículo, projetos e contato.', url: 'https://danielscharp.com.br', img: '/orcamentos/projetos/danielscharp.jpg' },
]

export const OPCIONAIS_SITE: Item[] = [
  { id: 'op-pagina', nome: 'Página adicional', qtd: 1, preco: 250, unidade: 'unico', opcional: true, quantidadeMaxima: 20 },
  { id: 'op-gmn', nome: 'Google Meu Negócio', qtd: 1, preco: 350, unidade: 'unico', opcional: true },
  { id: 'op-manut', nome: 'Manutenção Profissional', qtd: 1, preco: 199, unidade: 'mensal', opcional: true },
  { id: 'op-monit', nome: 'Monitoramento de comportamento', descricao: 'Mapas de calor, gravações de sessão e relatório mensal com 3 a 5 sugestões de melhoria.', qtd: 1, preco: 150, unidade: 'mensal', opcional: true },
  { id: 'op-monit-mel', nome: 'Monitoramento + melhorias', descricao: 'Relatório mensal de comportamento e até 4 melhorias pequenas por mês aplicadas no site. Sai 23% mais barato que contratar os dois separados.', qtd: 1, preco: 300, unidade: 'mensal', opcional: true },
  { id: 'op-mel', nome: 'Plano mensal de melhorias', descricao: 'Até 4 melhorias pequenas por mês, sem monitoramento. Sai 25% mais barato que 4 pedidos avulsos.', qtd: 1, preco: 240, unidade: 'mensal', opcional: true },
  { id: 'op-avulsas', nome: 'Melhorias avulsas', descricao: 'Orçadas sob consulta a cada pedido, sem mensalidade. Valor mínimo de R$ 80 por pedido.', qtd: 1, preco: 80, unidade: 'minimo', opcional: true },
  { id: 'op-analise', nome: 'Análise inicial de comportamento', descricao: 'Análise única depois de 30 dias de dados, com relatório e plano de melhorias.', qtd: 1, preco: 350, unidade: 'unico', opcional: true },
]

export const APROVACAO: Bloco = { tipo: 'aprovacao', titulo: 'Vamos começar?', texto: 'Marque abaixo os serviços adicionais que deseja e envie a sua aprovação pelo WhatsApp ou por e-mail. A mensagem já sai pronta com o número do orçamento, a revisão e o valor. O projeto começa após o pagamento da entrada de 50%.' }

// {cliente} é trocado pelo nome do cliente na hora de exibir.
export const blocosPropostaDeSite = (): Bloco[] => [
  { tipo: 'capa', sobretitulo: 'Proposta comercial', titulo: 'Um site sob medida para {cliente}', subtitulo: 'Código próprio, rápido e pensado para transformar visitas em contatos. Abaixo estão o escopo, o prazo e o investimento.' },
  { tipo: 'destaques', titulo: 'Por que ter um site próprio', itens: [
    { t: 'Presença profissional', d: 'Seu negócio com endereço próprio, passando confiança desde o primeiro clique.' },
    { t: 'Encontrado no Google', d: 'Estrutura e textos preparados para as buscas da sua região.' },
    { t: 'Contato direto', d: 'Botões de WhatsApp e formulário levam o visitante até você.' },
    { t: 'Código próprio', d: 'Sem construtor pago por mês: o site é leve, seguro e seu.' },
  ] },
  { tipo: 'etapas', titulo: 'Como funciona', itens: [
    { t: 'Briefing', d: 'Conversa rápida para entender o negócio, o público e os objetivos.' },
    { t: 'Layout', d: 'Apresento a proposta visual da página principal para sua aprovação.' },
    { t: 'Desenvolvimento', d: 'Construo o site completo, já responsivo e otimizado.' },
    { t: 'Ajustes', d: 'Até 2 rodadas de ajustes sobre o site pronto.' },
    { t: 'Publicação', d: 'Site no ar no seu domínio, com treinamento de uso.' },
  ] },
  { tipo: 'inclusos', titulo: 'Incluso no projeto', itens: ['Layout responsivo para celular, tablet e computador', 'Certificado de segurança (HTTPS)', 'SEO básico nas páginas', 'Botão de WhatsApp', 'Formulário de contato', 'Integração com Google Analytics', 'Otimização de velocidade', 'Mapa de localização', 'Links para redes sociais', 'Instalação de mapa de calor e gravação de sessões, para ver onde os visitantes clicam', 'Aviso de cookies conforme a LGPD', 'Treinamento de uso'] },
  { tipo: 'investimento', titulo: 'Investimento', nota: 'Valores válidos para o escopo descrito nesta proposta.' },
  { tipo: 'opcionais', titulo: 'Complete o seu projeto', intro: 'Marque na hora de aprovar os serviços que deseja contratar. Se não marcar nenhum, o orçamento cobre apenas o desenvolvimento do site.' },
  { tipo: 'texto', titulo: 'Como funcionam as melhorias', corpo: 'Melhoria pequena é uma alteração de até 30 minutos em algo que já existe no site: trocar textos, imagens, cores, botões ou links, reordenar ou ajustar uma seção.\n\nNo plano mensal estão incluídas até 4 melhorias pequenas por mês. As que não forem usadas não acumulam para o mês seguinte.\n\nMudanças maiores, como nova página, nova seção, nova funcionalidade, integração ou mudança de layout, têm taxa adicional, mesmo no plano mensal. O valor é combinado e aprovado por você antes de qualquer trabalho.\n\nMelhorias avulsas são orçadas sob consulta a cada pedido, com valor mínimo de R$ 80.' },
  { tipo: 'materiais', titulo: 'O que eu preciso de você', itens: ['Logotipo em boa resolução', 'Textos sobre a empresa e os serviços', 'Fotos do negócio, da equipe ou dos produtos', 'Acesso ao domínio, ou a escolha de um novo', 'Links das redes sociais'] },
  { tipo: 'condicoes', titulo: 'Condições', itens: ['O prazo começa a contar a partir do recebimento dos materiais.', 'Estão incluídas 2 rodadas de ajustes. Ajustes extras custam R$ 80 por hora.', 'Pedidos fora do escopo são orçados à parte.', 'A publicação acontece após o pagamento final.'] },
  { tipo: 'portfolio', titulo: 'Projetos recentes', itens: PORTFOLIO },
  { tipo: 'faq', titulo: 'Perguntas frequentes', itens: [
    { t: 'A hospedagem está inclusa?', d: 'A hospedagem pode ser contratada à parte ou junto com um plano de manutenção.' },
    { t: 'Vou conseguir alterar o site depois?', d: 'Sim. Pequenas alterações entram na manutenção mensal ou são cobradas por hora técnica.' },
    { t: 'E se eu ainda não tiver domínio?', d: 'Eu ajudo a escolher e registrar. O domínio custa cerca de R$ 40 por ano.' },
    { t: 'Quando o prazo começa?', d: 'A partir do recebimento de todos os materiais da lista acima.' },
  ] },
  APROVACAO,
]
