// Gera os dados da demonstração do painel (/painel/demo) a partir das páginas
// fictícias de public/painel/demo:
//   lib/analytics/demo/pages.json        posição dos elementos clicáveis em cada tela (mapa de calor)
//   lib/analytics/demo/recordings.json   gravações de sessão, feitas com o próprio t-rec.js
// Só precisa rodar de novo se essas páginas mudarem. Usa o Playwright, que não
// é dependência do projeto: `npx playwright install chromium` e
// `NODE_PATH=$(npm root -g) node scripts/build-demo.mjs`.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { gunzipSync } from 'node:zlib'

const { chromium } = createRequire(import.meta.url)('playwright')

const ORIGIN = 'http://localhost:9'
const SITE = new URL('../public/painel/demo/', import.meta.url)
const OUT = new URL('../lib/analytics/demo/', import.meta.url)
const PAGES = { '/': 'inicio.html', '/cardapio': 'cardapio.html', '/encomendas': 'encomendas.html' }
const PATHS = Object.fromEntries(Object.entries(PAGES).map(([path, file]) => [file, path]))
// Mesmas larguras em que o painel desenha a página no mapa de calor.
const SCREENS = { desktop: [1440, 900], tablet: [820, 1100], mobile: [390, 844] }
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36'

const browser = await chromium.launch()

async function openContext(device, onChunk) {
  const [width, height] = SCREENS[device]
  const context = await browser.newContext({ viewport: { width, height }, userAgent: UA })
  await context.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }))
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.pathname === '/api/record') {
      onChunk?.(url.searchParams, route.request().postDataBuffer())
      return route.fulfill({ status: 204 })
    }
    if (url.pathname === '/t-rec.js') {
      return route.fulfill({ contentType: 'text/javascript', body: await readFile(new URL('../public/t-rec.js', import.meta.url)) })
    }
    const file = url.pathname.slice(1)
    if (url.origin !== ORIGIN || !(PATHS[file] || file === 'estilo.css')) return route.abort()
    let body = await readFile(new URL(file, SITE), 'utf8')
    if (onChunk && PATHS[file]) body = body.replace('</head>', '<script src="/t-rec.js" async></script></head>')
    return route.fulfill({ contentType: file.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8', body })
  })
  return context
}

async function measurePages() {
  const pages = {}
  for (const [path, file] of Object.entries(PAGES)) {
    pages[path] = {}
    for (const device of Object.keys(SCREENS)) {
      const context = await openContext(device)
      const page = await context.newPage()
      await page.goto(`${ORIGIN}/${file}`)
      pages[path][device] = await page.evaluate(() => ({
        height: document.documentElement.scrollHeight,
        spots: [...document.querySelectorAll('[data-peso]')].map((el) => {
          const r = el.getBoundingClientRect()
          const text = (el.getAttribute('placeholder') || el.querySelector('h3')?.textContent || el.textContent).trim()
          return {
            label: text,
            weight: Number(el.dataset.peso),
            ...(el.dataset.contato ? { contact: el.dataset.contato } : {}),
            x: Math.round(r.left + r.width / 2 - document.documentElement.clientWidth / 2),
            y: Math.round(r.top + scrollY + r.height / 2),
            w: Math.round(r.width),
            h: Math.round(r.height),
          }
        }),
      }))
      await context.close()
    }
  }
  return pages
}

/** Grava uma visita encenada. `act` recebe utilitários com ritmo parecido com o de uma pessoa. */
async function record(device, act) {
  const chunks = []
  const paths = []
  let clicks = 0
  const context = await openContext(device, (params, body) => {
    const json = body[0] === 0x1f ? gunzipSync(body) : body
    chunks.push(...JSON.parse(json.toString('utf8')))
  })
  const page = await context.newPage()
  page.on('framenavigated', () => {
    const path = PATHS[new URL(page.url()).pathname.slice(1)]
    if (path) paths.push(path)
  })
  await page.goto(`${ORIGIN}/inicio.html`)
  await page.waitForTimeout(1500)
  await act({
    page,
    wait: (ms) => page.waitForTimeout(ms),
    scroll: async (total) => {
      for (let i = 0; i < 12; i++) {
        await page.mouse.wheel(0, total / 12)
        await page.waitForTimeout(90)
      }
    },
    click: async (locator) => {
      const box = await locator.boundingBox()
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 })
      await page.waitForTimeout(350)
      clicks += 1
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
      await page.waitForTimeout(900)
    },
  })
  // O navegador automatizado não dispara pagehide ao fechar.
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  await page.waitForTimeout(500)
  await context.close()
  const events = chunks.sort((a, b) => a.timestamp - b.timestamp)
  return {
    device,
    viewport: SCREENS[device].join('×'),
    pages: paths.filter((p, i) => p !== paths[i - 1]),
    clicks,
    durationMs: events.at(-1).timestamp - events[0].timestamp,
    events,
  }
}

const whats = (page) => page.getByText(/WhatsApp/).first()
// O link do WhatsApp não pode sair da página durante a gravação.
const stay = (page) =>
  page.evaluate(() => document.addEventListener('click', (e) => e.target.closest('a[href^="http"]:not([href*="localhost"])') && e.preventDefault()))

const [pages, ...recordings] = await Promise.all([
  measurePages(),
  record('desktop', async ({ page, wait, scroll, click }) => {
    await scroll(700)
    await wait(1200)
    await scroll(-700)
    await click(page.getByRole('link', { name: 'Ver cardápio' }))
    await wait(1200)
    await scroll(800)
    await wait(1000)
    await stay(page)
    await click(whats(page))
  }),
  record('mobile', async ({ page, wait, scroll, click }) => {
    await wait(1500)
    await scroll(900)
    await wait(1300)
    await scroll(500)
    await wait(900)
    await scroll(-1400)
    await stay(page)
    await click(whats(page))
  }),
  record('desktop', async ({ page, wait, click }) => {
    await click(page.getByRole('link', { name: 'Encomendas' }))
    await wait(1000)
    for (const [name, text] of [['nome', 'Visitante Teste'], ['email', 'visitante@example.com'], ['mensagem', 'Bolo para 30 pessoas']]) {
      const field = page.locator(`[name=${name}]`)
      await click(field)
      await field.pressSequentially(text, { delay: 70 })
      await wait(500)
    }
    await click(page.getByRole('button'))
    await wait(800)
  }),
])

await browser.close()
await mkdir(OUT, { recursive: true })
await writeFile(new URL('pages.json', OUT), `${JSON.stringify(pages, null, 1)}\n`)
await writeFile(new URL('recordings.json', OUT), `${JSON.stringify(recordings)}\n`)
for (const r of recordings) console.log(r.device, r.pages, r.clicks, r.durationMs, r.events.length, 'eventos')
