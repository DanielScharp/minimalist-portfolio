'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { AnalyticsSummary } from '@/lib/analytics/queries'
import { DEMO_SITE, MAIN_SITE, Panel } from './dashboard'
import { demoPageUrl, pageLabel, pageUrl } from './format'

type Device = 'desktop' | 'tablet' | 'mobile'
type Mode = 'clicks' | 'scroll'
type Point = { x: number; y: number }

// Largura em que a página é desenhada para cada tipo de dispositivo.
const FRAME_WIDTH: Record<Device, number> = { desktop: 1440, tablet: 820, mobile: 390 }
const DEVICE_LABELS: Record<Device, string> = { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Celular' }
const MAX_FRAME_HEIGHT = 12_000
const RADIUS = 28

export function ClickHeatmap({
  pages,
  days,
  site,
  origin,
  api,
}: {
  pages: AnalyticsSummary['pages']
  days: number
  site: string
  /** Endereço do site (vazio = o próprio portfólio, mesma origem do painel). */
  origin: string
  /** Base das rotas de dados (a demonstração usa outra). */
  api: string
}) {
  const [selected, setSelected] = useState(0)
  const [device, setDevice] = useState<Device>('desktop')
  const [mode, setMode] = useState<Mode>('clicks')
  const [points, setPoints] = useState<Point[]>([])
  const [reach, setReach] = useState<number[]>([])
  const [dataHeight, setDataHeight] = useState(0)
  const [frameHeight, setFrameHeight] = useState(900)
  const [scale, setScale] = useState(1)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const page = pages[selected] ?? { path: '/', view: site === MAIN_SITE ? 'sobre' : null }
  const width = FRAME_WIDTH[device]

  useEffect(() => {
    if (selected >= pages.length) setSelected(0)
  }, [pages, selected])

  // Busca os cliques da página, aba e dispositivo selecionados.
  useEffect(() => {
    const params = new URLSearchParams({ site, path: page.path, device, days: String(days) })
    if (page.view) params.set('view', page.view)
    let cancelled = false
    fetch(`${api}/heatmap?${params}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { points: [], reach: [] }))
      .then((json) => {
        if (cancelled) return
        setPoints(json.points ?? [])
        setReach(json.reach ?? [])
        setDataHeight(json.pageHeight ?? 0)
      })
      .catch(() => {
        if (cancelled) return
        setPoints([])
        setReach([])
      })
    return () => {
      cancelled = true
    }
  }, [api, site, page.path, page.view, device, days])

  // Ajusta a escala para a página caber na largura do painel.
  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const update = () => setScale(Math.min(1, wrapper.clientWidth / width))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(wrapper)
    return () => observer.disconnect()
  }, [width])

  // Mede a altura real da página no iframe. Em outro domínio o navegador não
  // deixa ler o iframe; aí usa a altura típica registrada pelas visitas.
  const measureFrame = useCallback(() => {
    let height = 0
    try {
      const doc = frameRef.current?.contentDocument
      if (doc) height = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight ?? 0)
    } catch {}
    if (!height) height = dataHeight
    if (height) setFrameHeight(Math.min(Math.max(height, 600), MAX_FRAME_HEIGHT))
  }, [dataHeight])

  useEffect(() => {
    const timer = window.setInterval(measureFrame, 1500)
    return () => window.clearInterval(timer)
  }, [measureFrame])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (mode === 'clicks') drawHeatmap(canvas, points, width, frameHeight)
    else drawScrollmap(canvas, reach, width, frameHeight, scale)
  }, [mode, points, reach, width, frameHeight, scale])

  return (
    <Panel
      title={mode === 'clicks' ? 'Mapa de calor dos cliques' : 'Mapa de calor da rolagem'}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            label="Tipo de mapa"
            value={mode}
            onChange={setMode}
            options={[
              ['clicks', 'Cliques'],
              ['scroll', 'Rolagem'],
            ]}
          />
          <select
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
            className="max-w-[14rem] cursor-pointer rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-foreground"
            aria-label="Página"
          >
            {pages.length === 0 && <option value={0}>{site === MAIN_SITE ? 'Home · sobre' : 'Home'}</option>}
            {pages.map((p, i) => (
              <option key={`${p.path}|${p.view}`} value={i}>
                {pageLabel(p.path, p.view, p.label)}
              </option>
            ))}
          </select>
          <SegmentedControl
            label="Dispositivo"
            value={device}
            onChange={setDevice}
            options={(Object.keys(FRAME_WIDTH) as Device[]).map((d) => [d, DEVICE_LABELS[d]])}
          />
        </div>
      }
    >
      <p className="mb-3 text-xs text-muted-foreground">
        {mode === 'clicks'
          ? points.length === 0
            ? 'Nenhum clique registrado nesta página e dispositivo no período.'
            : `${points.length} cliques. Áreas mais quentes receberam mais cliques.`
          : reach.length === 0
            ? 'Nenhuma visualização registrada nesta página e dispositivo no período.'
            : `${reach.length} visualizações. Vermelho: quase todos viram esse trecho; azul: poucos chegaram até ali. As linhas marcam até onde 75%, 50% e 25% dos visitantes rolaram.`}
      </p>
      <div ref={wrapperRef} className="max-h-[75vh] w-full overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-background">
        <div style={{ height: frameHeight * scale }}>
          <div
            className="relative mx-auto origin-top-left"
            style={{ width, height: frameHeight, transform: `scale(${scale})` }}
          >
            <iframe
              key={`${site}|${page.path}|${page.view}|${device}`}
              ref={frameRef}
              src={site === DEMO_SITE ? demoPageUrl(page.path) : `${origin}${pageUrl(page.path, page.view)}`}
              title="Pré-visualização da página"
              onLoad={measureFrame}
              scrolling="no"
              className="pointer-events-none absolute inset-0 border-0"
              style={{ width, height: frameHeight }}
            />
            <canvas
              ref={canvasRef}
              className="pointer-events-none absolute inset-0"
              style={{ width, height: frameHeight }}
            />
          </div>
        </div>
      </div>
    </Panel>
  )
}

function SegmentedControl<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: T
  onChange: (value: T) => void
  options: [T, string][]
}) {
  return (
    <div className="flex rounded-lg border border-border p-0.5" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          aria-pressed={value === key}
          className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            value === key ? 'bg-accent/15 text-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

/**
 * Mapa de rolagem: para cada altura da página, a fração das visualizações
 * que chegou a ver aquele trecho. Também marca até onde 75%, 50% e 25%
 * dos visitantes rolaram.
 */
function drawScrollmap(canvas: HTMLCanvasElement, reach: number[], width: number, height: number, scale: number) {
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)
  if (reach.length === 0) return

  const sorted = [...reach].sort((a, b) => a - b)
  const n = sorted.length
  // Quantas visualizações chegaram pelo menos até y (busca binária).
  const reachedAt = (y: number) => {
    let lo = 0
    let hi = n
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (sorted[mid] < y) lo = mid + 1
      else hi = mid
    }
    return n - lo
  }

  const band = 6
  for (let y = 0; y < height; y += band) {
    const fraction = reachedAt(y + band / 2) / n
    if (fraction === 0) {
      ctx.fillStyle = 'rgba(15,23,42,0.6)' // ninguém chegou até aqui
    } else {
      const [r, g, b] = heatColor(fraction)
      ctx.fillStyle = `rgba(${r},${g},${b},0.38)`
    }
    ctx.fillRect(0, y, width, band)
  }

  const fontSize = Math.round(13 / scale)
  ctx.font = `600 ${fontSize}px ui-sans-serif, system-ui, sans-serif`
  // Quando várias marcas caem no mesmo lugar (ex.: todos chegaram ao fim),
  // mostra só a maior fatia: "pelo menos 75% chegaram até aqui".
  const marks: { share: number; y: number }[] = []
  for (const share of [0.75, 0.5, 0.25]) {
    const index = Math.min(n - 1, Math.max(0, Math.floor(n * (1 - share))))
    const y = Math.min(sorted[index], height - 2)
    if (marks.some((m) => Math.abs(m.y - y) < 28 / scale)) continue
    marks.push({ share, y })
  }

  for (const { y } of marks) {
    ctx.setLineDash([10 / scale, 6 / scale])
    ctx.lineWidth = 2 / scale
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
    ctx.setLineDash([])

    const text = `${Math.round((reachedAt(y) / n) * 100)}% chegaram até aqui`
    const padX = 8 / scale
    const boxH = fontSize + 10 / scale
    const boxW = ctx.measureText(text).width + padX * 2
    const boxY = Math.max(0, y - boxH - 4 / scale)
    ctx.fillStyle = 'rgba(11,13,18,0.85)'
    ctx.fillRect(12 / scale, boxY, boxW, boxH)
    ctx.fillStyle = '#ffffff'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 12 / scale + padX, boxY + boxH / 2)
  }
}

/**
 * Acumula a intensidade de cada clique num canal alfa e depois colore
 * do azul (poucos cliques) ao vermelho (muitos cliques).
 */
function drawHeatmap(canvas: HTMLCanvasElement, points: Point[], width: number, height: number) {
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)
  if (points.length === 0) return

  const alpha = Math.max(0.05, Math.min(0.35, 12 / Math.sqrt(points.length)))
  for (const p of points) {
    const x = width / 2 + p.x
    if (x < -RADIUS || x > width + RADIUS || p.y > height + RADIUS) continue
    const gradient = ctx.createRadialGradient(x, p.y, 0, x, p.y, RADIUS)
    gradient.addColorStop(0, `rgba(0,0,0,${alpha})`)
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(x - RADIUS, p.y - RADIUS, RADIUS * 2, RADIUS * 2)
  }

  const image = ctx.getImageData(0, 0, width, height)
  const pixels = image.data
  let max = 0
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > max) max = pixels[i]
  if (max === 0) return

  for (let i = 0; i < pixels.length; i += 4) {
    const a = pixels[i + 3]
    if (a === 0) continue
    const t = a / max
    const [r, g, b] = heatColor(t)
    pixels[i] = r
    pixels[i + 1] = g
    pixels[i + 2] = b
    pixels[i + 3] = Math.round(80 + 150 * t)
  }
  ctx.putImageData(image, 0, 0)
}

const STOPS: [number, [number, number, number]][] = [
  [0, [37, 99, 235]],
  [0.35, [6, 182, 212]],
  [0.6, [132, 204, 22]],
  [0.8, [250, 204, 21]],
  [1, [220, 38, 38]],
]

function heatColor(t: number): [number, number, number] {
  for (let i = 1; i < STOPS.length; i++) {
    const [end, c1] = STOPS[i]
    if (t <= end) {
      const [start, c0] = STOPS[i - 1]
      const k = (t - start) / (end - start)
      return [0, 1, 2].map((j) => Math.round(c0[j] + (c1[j] - c0[j]) * k)) as [number, number, number]
    }
  }
  return STOPS[STOPS.length - 1][1]
}
