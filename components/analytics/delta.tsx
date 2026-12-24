import { formatNumber } from './format'

/**
 * Variação em relação ao período anterior de mesma duração. Mostra também o
 * valor de antes, porque "+100%" de 1 para 2 não é o mesmo que de 100 para 200.
 */
export function Delta({
  current,
  previous,
  unit = 'percent',
  format = formatNumber,
}: {
  current: number
  /** Sem valor quando a coleta ainda não cobria o período anterior inteiro. */
  previous: number | undefined
  /** "points" para valores que já são porcentagens. */
  unit?: 'percent' | 'points'
  format?: (value: number) => string
}) {
  if (previous === undefined) return <p className="mt-1 text-xs text-muted-foreground">Ainda sem período anterior</p>

  let change = 0
  let label = 'igual'
  if (unit === 'points') {
    change = Math.round(current) - Math.round(previous)
    label = `${Math.abs(change)} p.p.`
  } else if (previous > 0) {
    change = Math.round((current / previous - 1) * 100)
    label = `${formatNumber(Math.abs(change))}%`
  } else if (current > 0) {
    change = 1
    label = 'novo'
  }

  const color = change > 0 ? 'text-emerald-600 dark:text-emerald-400' : change < 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'
  return (
    <p className="mt-1 text-xs text-muted-foreground" title="Comparação com o período anterior de mesma duração">
      <span className={`font-medium ${color}`}>
        {change > 0 ? '▲ ' : change < 0 ? '▼ ' : ''}
        <span className="sr-only">{change > 0 ? 'subiu ' : change < 0 ? 'caiu ' : ''}</span>
        {change === 0 ? 'igual' : label}
      </span>{' '}
      · antes {format(previous)}
    </p>
  )
}
