import { aboutData, blogData, portfolioData, profileData, resumeData, type BlogPost } from './portfolio-data'

// Domínio canônico do site (sem www). Usado em metadados, sitemap, robots e JSON-LD.
export const SITE_URL = 'https://danielscharp.com.br'

export const SITE_NAME = 'Daniel Scharp | Desenvolvedor Full-Stack'

export const SITE_TITLE = 'Daniel Scharp | Desenvolvedor Full-Stack e Programador em São Paulo'

export const SITE_DESCRIPTION =
  'Daniel Scharp é programador e desenvolvedor full-stack em São Paulo. Cria sites, landing pages, e-commerces, sistemas web e APIs com React, Next.js, TypeScript, C# e .NET. Disponível para freelas e novas oportunidades.'

export const SITE_KEYWORDS = [
  'Daniel Scharp',
  'Daniel desenvolvedor',
  'Daniel programador',
  'desenvolvedor de sites',
  'desenvolvedor de sistemas',
  'desenvolvedor web',
  'desenvolvedor full-stack',
  'programador',
  'programador full-stack',
  'programador freelancer',
  'desenvolvedor freelancer',
  'criação de sites',
  'criação de landing page',
  'desenvolvimento de sistemas web',
  'desenvolvedor React',
  'desenvolvedor Next.js',
  'desenvolvedor .NET',
  'desenvolvedor C#',
  'programador São Paulo',
  'desenvolvedor de sites São Paulo',
]

/** Converte a data dos posts ("2026-12-15 09:00:00", horário de Brasília) em ISO 8601. */
export function toIsoDate(date: string) {
  return `${date.trim().replace(' ', 'T')}-03:00`
}

export const postUrl = (post: Pick<BlogPost, 'slug'>) => `${SITE_URL}/blog/${post.slug}`

const absolute = (path: string) => (path.startsWith('http') ? path : `${SITE_URL}${path}`)

const sameAs = Object.values(profileData.social).map((url) => url.replace(/\/$/, ''))

const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`
const SERVICE_ID = `${SITE_URL}/#service`

const knowsAbout = [
  ...aboutData.hardSkills.languages.map((s) => s.name),
  ...aboutData.hardSkills.frameworks.map((s) => s.name),
  ...aboutData.hardSkills.tools.map((s) => s.name),
  'Desenvolvimento de sites',
  'Desenvolvimento de sistemas web',
  'APIs REST',
  'Arquitetura de software',
  'Microsserviços',
  'Clean Code',
  'Integração com IA e LLMs',
]

const currentJob = resumeData.experience[0]

export function personJsonLd() {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: profileData.name,
    givenName: 'Daniel',
    familyName: 'Scharp',
    alternateName: ['Daniel', 'Daniel Scharp Programador', 'Daniel Scharp Desenvolvedor'],
    url: SITE_URL,
    image: profileData.avatar,
    email: `mailto:${profileData.email}`,
    jobTitle: 'Desenvolvedor Full-Stack',
    description: SITE_DESCRIPTION,
    worksFor: {
      '@type': 'Organization',
      name: currentJob.title.split('–')[1]?.trim() ?? 'Freitas Leiloeiro Oficial',
    },
    hasOccupation: {
      '@type': 'Occupation',
      name: 'Desenvolvedor Full-Stack',
      alternateName: ['Programador', 'Desenvolvedor de sites', 'Desenvolvedor de sistemas', 'Desenvolvedor web'],
      occupationLocation: { '@type': 'City', name: 'São Paulo' },
      skills: knowsAbout.join(', '),
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'Universidade Cruzeiro do Sul',
    },
    knowsAbout,
    knowsLanguage: ['pt-BR'],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'São Paulo',
      addressRegion: 'SP',
      addressCountry: 'BR',
    },
    sameAs,
  }
}

/** Grafo da página inicial: pessoa, site, serviço profissional e projetos do portfólio. */
export function homeJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      personJsonLd(),
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: ['Daniel Scharp', 'danielscharp.com.br'],
        description: SITE_DESCRIPTION,
        inLanguage: 'pt-BR',
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#profilepage`,
        url: SITE_URL,
        name: SITE_TITLE,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: { '@id': PERSON_ID },
      },
      {
        '@type': 'ProfessionalService',
        '@id': SERVICE_ID,
        name: 'Daniel Scharp - Desenvolvimento de Sites e Sistemas',
        url: SITE_URL,
        image: profileData.avatar,
        email: profileData.email,
        telephone: profileData.phone.replace(/[^\d+]/g, ''),
        description:
          'Criação de sites, landing pages, e-commerces, sistemas web sob medida e APIs para empresas e profissionais.',
        founder: { '@id': PERSON_ID },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'São Paulo',
          addressRegion: 'SP',
          addressCountry: 'BR',
        },
        areaServed: [
          { '@type': 'City', name: 'São Paulo' },
          { '@type': 'Country', name: 'Brasil' },
        ],
        knowsAbout,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Serviços de desenvolvimento',
          itemListElement: [
            'Criação de sites institucionais',
            'Criação de landing pages',
            'Desenvolvimento de e-commerce',
            'Desenvolvimento de sistemas web sob medida',
            'Desenvolvimento de APIs REST com .NET e Node.js',
            'Modernização de sistemas legados',
          ].map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
        },
        sameAs,
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#portfolio`,
        name: 'Portfólio de projetos de Daniel Scharp',
        itemListElement: portfolioData.projects.map((project, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'CreativeWork',
            name: project.title,
            description: project.description,
            url: project.liveUrl,
            image: absolute(project.image),
            keywords: project.tech.join(', '),
            creator: { '@id': PERSON_ID },
          },
        })),
      },
    ],
  }
}

export function blogIndexJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${SITE_URL}/blog#blog`,
    url: `${SITE_URL}/blog`,
    name: 'Blog de Daniel Scharp',
    description:
      'Artigos sobre desenvolvimento web, Next.js, React, C#, .NET, arquitetura de software, microsserviços e IA.',
    inLanguage: 'pt-BR',
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    blogPost: blogData.posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: postUrl(post),
      datePublished: toIsoDate(post.date),
    })),
  }
}

export function blogPostJsonLd(post: BlogPost) {
  const url = postUrl(post)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        mainEntityOfPage: url,
        url,
        headline: post.title,
        description: post.excerpt,
        image: `${url}/opengraph-image`,
        datePublished: toIsoDate(post.date),
        dateModified: toIsoDate(post.date),
        inLanguage: 'pt-BR',
        articleSection: post.category,
        keywords: post.tags.join(', '),
        author: {
          '@type': 'Person',
          '@id': PERSON_ID,
          name: profileData.name,
          url: SITE_URL,
          sameAs,
        },
        publisher: { '@id': PERSON_ID },
        isPartOf: { '@id': `${SITE_URL}/blog#blog` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  }
}
