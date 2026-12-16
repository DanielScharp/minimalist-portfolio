import { aboutData, blogData, portfolioData, profileData, resumeData } from '@/lib/portfolio-data'
import { SITE_DESCRIPTION, SITE_URL, postUrl } from '@/lib/seo'

// llms.txt: resumo em Markdown para assistentes de IA (ChatGPT, Claude, Perplexity...)
// entenderem quem é o Daniel e o que ele faz. Gerado a partir dos mesmos dados do site.
export const dynamic = 'force-static'

function buildLlmsTxt() {
  const skills = [
    ...aboutData.hardSkills.languages,
    ...aboutData.hardSkills.frameworks,
    ...aboutData.hardSkills.tools,
  ].map((s) => s.name)

  const lines = [
    `# ${profileData.name}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    'Daniel Scharp é desenvolvedor full-stack (programador) baseado em São Paulo, Brasil. Desenvolve sites, landing pages, e-commerces, sistemas web sob medida e APIs. Atende empresas e profissionais que precisam de um desenvolvedor de sites ou de sistemas (freelance) e está aberto a conversar com recrutadores sobre vagas de desenvolvedor.',
    '',
    '## Contato',
    '',
    `- Site: ${SITE_URL}`,
    `- E-mail: ${profileData.email}`,
    `- Telefone/WhatsApp: ${profileData.phone}`,
    `- LinkedIn: ${profileData.social.linkedin}`,
    `- GitHub: ${profileData.social.github}`,
    `- Localização: São Paulo, SP, Brasil`,
    '',
    '## Serviços',
    '',
    '- Criação de sites institucionais e landing pages',
    '- Desenvolvimento de e-commerce',
    '- Sistemas web sob medida e painéis administrativos',
    '- APIs REST com C#/.NET e Node.js',
    '- Modernização de sistemas legados',
    '',
    '## Tecnologias',
    '',
    skills.join(', '),
    '',
    '## Experiência profissional',
    '',
    ...resumeData.experience.map((job) => `- **${job.title}** (${job.period}): ${job.description}`),
    '',
    '## Formação',
    '',
    ...resumeData.education.map((course) => `- ${course.title} (${course.period})`),
    '',
    '## Projetos',
    '',
    ...portfolioData.projects.map(
      (p) => `- [${p.title}](${p.liveUrl}): ${p.description}. Stack: ${p.tech.join(', ')}.`,
    ),
    '',
    '## Artigos do blog',
    '',
    ...blogData.posts.map((post) => `- [${post.title}](${postUrl(post)}): ${post.excerpt}`),
    '',
  ]

  return lines.join('\n')
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
