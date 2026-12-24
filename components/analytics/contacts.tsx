import type { AnalyticsSummary } from '@/lib/analytics/queries'
import { CONTACT_LABELS } from '@/lib/analytics/contacts'
import { formatNumber, pageLabel } from './format'
import { Delta } from './delta'

/** Contatos gerados pelo site: o número que mais interessa ao dono do negócio. */
export function ContactsPanel({ data }: { data: AnalyticsSummary }) {
  const { totals, previous, contacts } = data
  const rate = totals.sessions ? (totals.contacts / totals.sessions) * 100 : 0

  return (
    <section className="grid gap-6 rounded-xl border border-accent/40 bg-accent/5 p-4 md:p-5 lg:grid-cols-4">
      <div>
        <h2 className="text-sm font-semibold text-foreground">Contatos gerados pelo site</h2>
        <p className="mt-2 text-4xl font-semibold text-foreground tabular-nums">{formatNumber(totals.contacts)}</p>
        <Delta current={totals.contacts} previous={previous?.contacts} />
        <p className="mt-2 text-xs text-muted-foreground">
          {totals.contacts > 0 && `${rate.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% das sessões. `}
          Conta uma vez por visita quem clicou em WhatsApp, telefone ou e-mail, ou enviou um formulário.
        </p>
      </div>
      {totals.contacts === 0 ? (
        <p className="self-center text-sm text-muted-foreground lg:col-span-3">Nenhum contato registrado neste período.</p>
      ) : (
        <>
          <Ranking title="Por canal" total={totals.contacts} rows={contacts.byKind.map((r) => [CONTACT_LABELS[r.kind] ?? r.kind, r.contacts])} />
          <Ranking title="Em que página" total={totals.contacts} rows={contacts.byPage.map((r) => [pageLabel(r.path, r.view, r.label), r.contacts])} />
          <Ranking title="De onde vieram" total={totals.contacts} rows={contacts.byReferrer.map((r) => [r.host, r.contacts])} />
        </>
      )}
    </section>
  )
}

function Ranking({ title, total, rows }: { title: string; total: number; rows: [string, number][] }) {
  return (
    <div className="min-w-0">
      <h3 className="mb-2 text-xs text-muted-foreground">{title}</h3>
      <ul className="space-y-2">
        {rows.map(([label, value]) => (
          <li key={label}>
            <div className="mb-1 flex justify-between gap-2 text-xs">
              <span className="truncate text-foreground" title={label}>{label}</span>
              <span className="font-medium text-foreground tabular-nums">{formatNumber(value)}</span>
            </div>
            <div className="h-1.5 rounded-full bg-secondary">
              <div className="h-1.5 rounded-full bg-accent" style={{ width: `${Math.min(100, (value / total) * 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
