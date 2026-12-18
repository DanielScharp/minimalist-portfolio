'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { AnalyticsSummary } from '@/lib/analytics/queries'
import { Panel } from './dashboard'
import { pageLabel, pageUrl } from './format'

type Device = 'desktop' | 'tablet' | 'mobile'
type Point = { x: number; y: number }

// Largura em que a página é desenhada para cada tipo de dispositivo.
const FRAME_WIDTH: Record<Device, number> = { desktop: 1440, tablet: 820, mobile: 390 }
const DEVICE_LABELS: Record<Device, string> = { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Celular' }
const MAX_FRAME_HEIGHT = 12_000
const RADIUS = 28

export function ClickHeatmap({ pages, days }: { pages: AnalyticsSummary['pages']; days: number }) {
  const [selected, setSelected] = useState(0)
  const [device, setDevice] = useState<Device>('desktop')
  const [points, setPoints] = useState<Point[]>([])
  const [frameHeight, setFrameHeight] = useState(900)
  const [scale, setScale] = useState(1)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const page = pages[selected] ?? { path: '/', view: 'sobre' }
  const width = FRAME_WIDTH[device]

  useEffect(() => {
    if (selected >= pages.length) setSelected(0)
  }, [pages, selected])

  // Busca os cliques da página, aba e dispositivo selecionados.
  useEffect(() => {
    const params = new URLSearchParams({ path: page.path, device, days: String(days) })
    if (page.view) params.set('view', page.view)
    let cancelled = false
    fetch(`/api/analytics/heatmap?${params}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { points: [] }))
      .then((json) => !cancelled && setPoints(json.points ?? []))
      .catch(() => !cancelled && setPoints([]))
    return () => {
      cancelled = true
    }
  }, [page.path, page.view, device, days])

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

  // Mede a altura real da página carregada no iframe (mesma origem).
  const measureFrame = useCallback(() => {
    const doc = frameRef.current?.contentDocument
    if (!doc) return
    const height = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight ?? 0)
    setFrameHeight(Math.min(Math.max(height, 600), MAX_FRAME_HEIGHT))
  }, [])

  useEffect(() => {
    const timer = window.setInterval(measureFrame, 1500)
    return () => window.clearInterval(timer)
  }, [measureFrame])

  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas) drawHeatmap(canvas, points, width, frameHeight)
  }, [points, width, frameHeight])

  return (
    <Panel
      title="Mapa de calor dos cliques"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
            className="max-w-[14rem] cursor-pointer rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-foreground"
            aria-label="Página"
          >
            {pages.length === 0 && <option value={0}>Home · sobre</option>}
            {pages.map((p, i) => (
              <option key={`${p.path}|${p.view}`} value={i}>
                {pageLabel(p.path, p.view)}
              </option>
            ))}
          </select>
          <div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Dispositivo">
            {(Object.keys(FRAME_WIDTH) as Device[]).map((d) => (
              <button
                key={d}
                onClick={() => setDevice(d)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  device === d ? 'bg-accent/15 text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {DEVICE_LABELS[d]}
              </button>
            ))}
          </div>
        </div>
      }
    >
      <p className="mb-3 text-xs text-muted-foreground">
        {points.length === 0
          ? 'Nenhum clique registrado nesta página e dispositivo no período.'
          : `${points.length} cliques. Áreas mais quentes receberam mais cliques.`}
      </p>
      <div ref={wrapperRef} className="w-full overflow-hidden rounded-lg border border-border bg-background">
        <div style={{ height: frameHeight * scale }}>
          <div
            className="relative mx-auto origin-top-left"
            style={{ width, height: frameHeight, transform: `scale(${scale})` }}
          >
            <iframe
              key={`${page.path}|${page.view}|${device}`}
              ref={frameRef}
              src={pageUrl(page.path, page.view)}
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
