'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2, Play, Trash2, X } from 'lucide-react'
import 'rrweb-player/dist/style.css'
import type { RecordingSummary } from '@/lib/analytics/recordings'
import { Panel } from './dashboard'
import { formatDuration } from './format'

const DEVICE_LABELS: Record<string, string> = { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Celular' }

function formatDateTime(utc: string) {
  const date = new Date(`${utc.replace(' ', 'T')}Z`)
  return date.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatBytes(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function SessionRecordings({ days, site }: { days: number; site: string }) {
  const [recordings, setRecordings] = useState<RecordingSummary[]>([])
  const [retentionDays, setRetentionDays] = useState(30)
  const [loading, setLoading] = useState(true)
  const [playing, setPlaying] = useState<RecordingSummary | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/analytics/recordings?site=${site}&days=${days}`, { cache: 'no-store' })
      const json = await response.json()
      setRecordings(json.recordings ?? [])
      if (json.retentionDays) setRetentionDays(json.retentionDays)
    } catch {
      setRecordings([])
    } finally {
      setLoading(false)
    }
  }, [days, site])

  useEffect(() => {
    load()
  }, [load])

  async function remove(sessionId: string) {
    await fetch(`/api/analytics/recordings/${sessionId}`, { method: 'DELETE' })
    setPlaying(null)
    setRecordings((list) => list.filter((r) => r.sessionId !== sessionId))
  }

  return (
    <Panel title="Gravações de sessão">
      <p className="mb-3 text-xs text-muted-foreground">
        Reprodução de cada visita: página, mouse, rolagem e cliques. O que é digitado nos campos fica mascarado.
        As gravações são apagadas após {retentionDays} dias.
      </p>

      {loading ? (
        <div className="flex justify-center py-8 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : recordings.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma gravação neste período.</p>
      ) : (
        <div className="max-h-[32rem] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-card">
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="py-2 font-medium">Quando</th>
                <th className="py-2 font-medium">Páginas</th>
                <th className="py-2 text-right font-medium">Duração</th>
                <th className="py-2 text-right font-medium">Cliques</th>
                <th className="hidden py-2 text-right font-medium md:table-cell">Dispositivo</th>
                <th className="hidden py-2 text-right font-medium md:table-cell">Origem</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {recordings.map((r) => (
                <tr key={r.sessionId} className="border-b border-border/50 last:border-0">
                  <td className="whitespace-nowrap py-2 pr-3 tabular-nums text-foreground">{formatDateTime(r.startedAt)}</td>
                  <td className="max-w-[16rem] truncate py-2 pr-3 text-muted-foreground" title={r.pages.join(' → ')}>
                    {r.pages.length ? r.pages.join(' → ') : r.entryPath}
                  </td>
                  <td className="py-2 text-right tabular-nums text-muted-foreground">{formatDuration(r.durationMs)}</td>
                  <td className="py-2 text-right tabular-nums text-muted-foreground">{r.clicks}</td>
                  <td className="hidden py-2 text-right text-muted-foreground md:table-cell">
                    {DEVICE_LABELS[r.device] ?? r.device}
                  </td>
                  <td className="hidden max-w-[10rem] truncate py-2 text-right text-muted-foreground md:table-cell">
                    {r.referrer ?? '(direto)'}
                  </td>
                  <td className="py-2 pl-3 text-right">
                    <button
                      onClick={() => setPlaying(r)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-accent/15 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent/25"
                    >
                      <Play className="h-3 w-3" /> Assistir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {playing && <ReplayModal recording={playing} onClose={() => setPlaying(null)} onDelete={remove} />}
    </Panel>
  )
}

function ReplayModal({
  recording,
  onClose,
  onDelete,
}: {
  recording: RecordingSummary
  onClose: () => void
  onDelete: (sessionId: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'empty' | 'error'>('loading')
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    let destroyed = false
    let player: unknown = null

    ;(async () => {
      try {
        const [response, { default: Player }] = await Promise.all([
          fetch(`/api/analytics/recordings/${recording.sessionId}`, { cache: 'no-store' }),
          import('rrweb-player'),
        ])
        const { events } = await response.json()
        if (destroyed) return
        if (!Array.isArray(events) || events.length < 2) return setStatus('empty')

        const target = containerRef.current
        if (!target) return
        const width = Math.min(target.clientWidth, 1200)
        const height = Math.round(Math.min(window.innerHeight * 0.62, width * 0.62))
        player = new Player({
          target,
          props: { events, width, height, autoPlay: true, skipInactive: true, speedOption: [1, 2, 4, 8] },
        })
        setStatus('ready')
      } catch {
        if (!destroyed) setStatus('error')
      }
    })()

    return () => {
      destroyed = true
      ;(player as { $destroy?: () => void } | null)?.$destroy?.()
      containerRef.current?.replaceChildren()
    }
  }, [recording.sessionId])

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-auto bg-black/70 p-3 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Reprodução da sessão"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-6xl rounded-2xl border border-border bg-card p-4 md:p-5">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Sessão de {formatDateTime(recording.startedAt)} · {formatDuration(recording.durationMs)}
            </h3>
            <p className="text-xs text-muted-foreground">
              {DEVICE_LABELS[recording.device] ?? recording.device} ({recording.viewport}) ·{' '}
              {recording.clicks} cliques · {formatBytes(recording.bytes)}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => (confirming ? onDelete(recording.sessionId) : setConfirming(true))}
              onBlur={() => setConfirming(false)}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs transition-colors ${
                confirming
                  ? 'border-destructive text-destructive'
                  : 'border-border text-muted-foreground hover:text-destructive'
              }`}
            >
              <Trash2 className="h-4 w-4" /> {confirming ? 'Confirmar exclusão' : 'Apagar'}
            </button>
            <button
              onClick={onClose}
              aria-label="Fechar"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {status === 'loading' && (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )}
        {status === 'empty' && (
          <p className="py-16 text-center text-sm text-muted-foreground">Esta gravação ainda não tem eventos suficientes.</p>
        )}
        {status === 'error' && (
          <p className="py-16 text-center text-sm text-destructive">Não foi possível carregar a gravação.</p>
        )}
        <div ref={containerRef} className="session-replay w-full overflow-hidden rounded-lg" />
      </div>
    </div>
  )
}
