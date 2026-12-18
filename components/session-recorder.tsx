'use client'

import { useEffect } from 'react'
import { deviceType, sessionId, shouldTrack } from '@/lib/analytics/client'

/**
 * Gravação da sessão com rrweb: registra a página, o mouse, a rolagem e os
 * cliques para reprodução no painel. Tudo que é digitado em campos é
 * mascarado (maskAllInputs), e qualquer elemento com data-rr-mask tem o
 * texto escondido. Os eventos vão em lotes compactados com gzip.
 */

const ENDPOINT = '/api/record'
const SEQ_KEY = 'analytics:rseq'
const START_KEY = 'analytics:rstart'
const FLUSH_INTERVAL_MS = 5_000
const MAX_BUFFERED_EVENTS = 400
const MAX_SESSION_MS = 30 * 60 * 1000
const MAX_SESSION_BYTES = 15 * 1024 * 1024
const BEACON_LIMIT = 60_000

type RecordedEvent = { timestamp: number }

function storageNumber(key: string, fallback: number) {
  try {
    const value = Number(sessionStorage.getItem(key))
    return Number.isFinite(value) && value > 0 ? value : fallback
  } catch {
    return fallback
  }
}

function storeNumber(key: string, value: number) {
  try {
    sessionStorage.setItem(key, String(value))
  } catch {}
}

async function gzip(text: string) {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
}

export function SessionRecorder() {
  useEffect(() => {
    if (!shouldTrack(location.pathname)) return
    if (typeof CompressionStream === 'undefined') return

    const sid = sessionId()
    let seq = storageNumber(SEQ_KEY, 0)
    let startedAt = storageNumber(START_KEY, 0)
    let buffer: RecordedEvent[] = []
    let sentBytes = 0
    let stopRecording: (() => void) | undefined
    let stopped = false

    const stop = () => {
      stopped = true
      stopRecording?.()
      stopRecording = undefined
    }

    const send = (body: Blob, leaving: boolean, last: number) => {
      const current = seq++
      storeNumber(SEQ_KEY, seq)
      sentBytes += body.size

      const params = new URLSearchParams({
        sid,
        seq: String(current),
        device: deviceType(window.innerWidth),
        vw: String(window.innerWidth),
        vh: String(window.innerHeight),
        path: location.pathname.slice(0, 255),
        dur: String(Math.max(0, Math.round(last - startedAt))),
      })
      const url = `${ENDPOINT}?${params}`

      if (leaving && navigator.sendBeacon && body.size < BEACON_LIMIT) {
        navigator.sendBeacon(url, body)
      } else {
        fetch(url, { method: 'POST', body, keepalive: leaving && body.size < BEACON_LIMIT })
          .then((response) => {
            if (response.status === 409) stop()
          })
          .catch(() => {})
      }

      if (sentBytes > MAX_SESSION_BYTES) stop()
    }

    const flush = async (leaving: boolean) => {
      if (buffer.length === 0) return
      const events = buffer
      buffer = []
      const json = JSON.stringify(events)
      const last = events[events.length - 1].timestamp

      // Ao sair da página não dá tempo de compactar (é assíncrono): o último
      // lote vai como JSON puro e o servidor compacta antes de gravar.
      if (leaving) {
        send(new Blob([json], { type: 'application/json' }), true, last)
        return
      }
      const gz = await gzip(json)
      send(new Blob([gz], { type: 'application/octet-stream' }), false, last)
    }

    const onEvent = (event: RecordedEvent) => {
      if (stopped) return
      if (!startedAt) {
        startedAt = event.timestamp
        storeNumber(START_KEY, startedAt)
      }
      if (event.timestamp - startedAt > MAX_SESSION_MS) {
        stop()
        flush(false)
        return
      }
      buffer.push(event)
      if (buffer.length >= MAX_BUFFERED_EVENTS) flush(false)
    }

    let cancelled = false
    import('rrweb').then(({ record }) => {
      if (cancelled || stopped) return
      stopRecording = record({
        emit: onEvent,
        maskAllInputs: true,
        maskTextSelector: '[data-rr-mask]',
        blockSelector: '[data-rr-block]',
        slimDOMOptions: 'all',
        recordCanvas: false,
        collectFonts: false,
        inlineImages: false,
        checkoutEveryNms: 10 * 60 * 1000,
        sampling: { mousemove: 50, scroll: 150, input: 'last', media: 800 },
      })
    })

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush(true)
    }
    const onPageHide = () => flush(true)
    const interval = window.setInterval(() => flush(false), FLUSH_INTERVAL_MS)

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onPageHide)

    return () => {
      cancelled = true
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onPageHide)
      flush(true)
      stop()
    }
  }, [])

  return null
}
