// Agentes de bots, crawlers e navegadores automatizados que não devem ser contados.
const BOT_PATTERN =
  /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|phantomjs|puppeteer|playwright|selenium|curl|wget|python|httpclient|axios|node-fetch|go-http|java\//i

export function isBot(userAgent: string | null | undefined) {
  if (!userAgent || userAgent.length < 20) return true
  return BOT_PATTERN.test(userAgent)
}
