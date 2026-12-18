import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

// Buscadores e assistentes de IA que devem poder ler e citar o portfólio.
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
  'Meta-ExternalAgent',
  'CCBot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/', '/painel', '/orcamento'] },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: ['/api/', '/painel', '/orcamento'] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
