export function formatDuration(ms: number) {
  const totalSeconds = Math.round(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return minutes > 0 ? `${minutes}min ${String(seconds).padStart(2, '0')}s` : `${seconds}s`
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('pt-BR').format(Math.round(value))
}

export function pageLabel(path: string, view: string | null, label?: string | null) {
  if (label) return label
  if (path === '/' && view) return `Home · ${view}`
  if (path === '/') return 'Home'
  return path
}

/** URL que abre a página na aba certa (a home aceita ?section=; o orçamento, ?id=). */
export function pageUrl(path: string, view: string | null) {
  if (path === '/' && view) return `/?section=${encodeURIComponent(view)}`
  if (path === '/orcamento' && view) return `/orcamento?id=${encodeURIComponent(view)}`
  return path
}
