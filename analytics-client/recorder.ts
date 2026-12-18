/**
 * t-rec.js: gravação da sessão com rrweb, carregada pelo t.js.
 * Registra a página, o mouse, a rolagem e os cliques para reprodução no
 * painel. Tudo que é digitado em campos é mascarado (maskAllInputs);
 * data-rr-mask esconde textos e data-rr-block exclui elementos.
 * Os eventos vão em lotes compactados com gzip.
 */
import { record } from '@rrweb/record'
import { deviceType, scriptOrigin, send, sessionId, shouldTrack } from './shared'

declare global {
  interface Window {
    __dsRecorder?: boolean
  }
}

const SEQ_KEY = 'analytics:rseq'
const START_KEY = 'analytics:rstart'
const FLUSH_INTERVAL_MS = 5_000
const MAX_BUFFERED_EVENTS = 400
const MAX_SESSION_MS = 30 * 60 * 1000
const MAX_SESSION_BYTES = 15 * 1024 * 1024

type RecordedEvent = { timestamp: number }

function storageNumber(key: string) {
  try {
    const value = Number(sessionStorage.getItem(key))
    return Number.isFinite(value) && value > 0 ? value : 0
  } catch {
    return 0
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

function startRecording() {
  if (window.__dsRecorder || !shouldTrack() || typeof CompressionStream === 'undefined') return
  window.__dsRecorder = true

  const endpoint = `${scriptOrigin('t-rec.js')}/api/record`
  const sid = sessionId()
  let seq = storageNumber(SEQ_KEY)
  let startedAt = storageNumber(START_KEY)
  let buffer: RecordedEvent[] = []
  let sentBytes = 0
  let stopped = false
  let stopRecording: (() => void) | undefined

  const stop = () => {
    stopped = true
    stopRecording?.()
    stopRecording = undefined
  }

  const upload = (body: BlobPart, size: number, leaving: boolean, last: number) => {
    const current = seq++
    storeNumber(SEQ_KEY, seq)
    sentBytes += size
    const params = new URLSearchParams({
      sid,
      seq: String(current),
      device: deviceType(window.innerWidth),
      vw: String(window.innerWidth),
      vh: String(window.innerHeight),
      path: location.pathname.slice(0, 255),
      dur: String(Math.max(0, Math.round(last - startedAt))),
    })
    send(`${endpoint}?${params}`, body, leaving, (status) => {
      if (status === 409) stop() // limite de tamanho da sessão no servidor
    })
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
    if (leaving) return upload(json, json.length, true, last)
    const gz = await gzip(json)
    upload(gz, gz.byteLength, false, last)
  }

  stopRecording = record({
    emit(event: RecordedEvent) {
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
    },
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

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush(true)
  })
  window.addEventListener('pagehide', () => flush(true))
  window.setInterval(() => flush(false), FLUSH_INTERVAL_MS)
}

startRecording()
