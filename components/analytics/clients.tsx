'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import type { AnalyticsClient } from '@/lib/analytics/clients'
import { MAIN_SITE, Panel, installSnippet, type SiteOption } from './dashboard'
import { formatDateTime } from './format'

const NEW_SITE = '__new__'
const FIELD =
  'h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-accent'
const SMALL_BUTTON =
  'cursor-pointer rounded-md border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50'

type Credentials = { email: string; site: string; password: string }

async function request(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    cache: 'no-store',
    ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  })
  const json = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(json.message || 'Não foi possível concluir. Tente de novo.')
  return json
}

/** Gestão dos acessos de clientes: cada acesso enxerga um único site, só para leitura. */
export function ClientsManager({ sites, onSitesChange }: { sites: SiteOption[]; onSitesChange: () => Promise<void> }) {
  const [clients, setClients] = useState<AnalyticsClient[] | null>(null)
  const [credentials, setCredentials] = useState<Credentials | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const json = await request('/api/analytics/clients', 'GET')
    setClients(json.clients)
  }, [])

  useEffect(() => {
    load().catch((err: Error) => setError(err.message))
  }, [load])

  /** Executa uma ação, recarrega as listas e devolve se deu certo. */
  async function run(action: () => Promise<Credentials | void>) {
    setBusy(true)
    setError(null)
    try {
      const created = await action()
      setCredentials(created ?? null)
      await Promise.all([load(), onSitesChange()])
      return true
    } catch (err) {
      setError((err as Error).message)
      return false
    } finally {
      setBusy(false)
    }
  }

  const siteOf = (id: string) => sites.find((s) => s.id === id)
  const managedSites = sites.filter((s) => s.managed)

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-foreground">
          {error}
        </div>
      )}

      {credentials && (
        <CredentialsCard
          credentials={credentials}
          site={siteOf(credentials.site)}
          onClose={() => setCredentials(null)}
        />
      )}

      <NewClientForm
        sites={sites.filter((s) => s.id !== MAIN_SITE)}
        busy={busy}
        onCreate={(body) => run(() => request('/api/analytics/clients', 'POST', body))}
      />

      <Panel title="Demonstração para vendas" actions={<CopyButton label="Copiar link" text={`${window.location.origin}/painel/demo`} />}>
        <p className="text-xs text-muted-foreground">
          Painel completo com dados fictícios, aberto sem login, para mostrar numa reunião ou incluir numa proposta:{' '}
          <a href="/painel/demo" target="_blank" className="text-accent underline">/painel/demo</a>
        </p>
      </Panel>

      <Panel title="Acessos">
        {clients === null ? (
          !error && <Loader2 className="mx-auto my-8 h-5 w-5 animate-spin text-muted-foreground" />
        ) : clients.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhum cliente com acesso ainda.</p>
        ) : (
          <ul className="divide-y divide-border/50">
            {clients.map((client) => (
              <li key={client.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-foreground">
                    {client.email}
                    {!client.active && (
                      <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">Pausado</span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {siteOf(client.site)?.name ?? client.site} ·{' '}
                    {client.lastLoginAt ? `último acesso em ${formatDateTime(client.lastLoginAt)}` : 'nunca entrou'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <ConfirmButton
                    label="Nova senha"
                    confirmLabel="Trocar a senha?"
                    disabled={busy}
                    onConfirm={() =>
                      run(() => request(`/api/analytics/clients/${client.id}`, 'PATCH', { resetPassword: true }))
                    }
                  />
                  <button
                    className={SMALL_BUTTON}
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        await request(`/api/analytics/clients/${client.id}`, 'PATCH', { active: !client.active })
                      })
                    }
                  >
                    {client.active ? 'Pausar' : 'Reativar'}
                  </button>
                  <ConfirmButton
                    label="Remover"
                    confirmLabel="Confirmar remoção"
                    disabled={busy}
                    onConfirm={() =>
                      run(async () => {
                        await request(`/api/analytics/clients/${client.id}`, 'DELETE')
                      })
                    }
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {managedSites.length > 0 && (
        <Panel title="Sites de clientes">
          <p className="mb-2 text-xs text-muted-foreground">
            Ao remover um site, a coleta é interrompida e os acessos dele são apagados. As métricas já gravadas continuam no banco.
          </p>
          <ul className="divide-y divide-border/50">
            {managedSites.map((site) => (
              <li key={site.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-foreground">{site.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {site.host} · {site.views ? 'recebendo dados' : 'sem dados nos últimos 30 dias'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <CopyButton label="Copiar script" text={installSnippet()} />
                  <ConfirmButton
                    label="Remover site"
                    confirmLabel="Remover site e acessos"
                    disabled={busy}
                    onConfirm={() =>
                      run(async () => {
                        await request(`/api/analytics/sites/${site.id}`, 'DELETE')
                      })
                    }
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}

function NewClientForm({
  sites,
  busy,
  onCreate,
}: {
  sites: SiteOption[]
  busy: boolean
  onCreate: (body: unknown) => Promise<boolean>
}) {
  const [siteId, setSiteId] = useState(NEW_SITE)
  const [name, setName] = useState('')
  const [domain, setDomain] = useState('')
  const [email, setEmail] = useState('')
  const isNew = siteId === NEW_SITE

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const created = await onCreate(isNew ? { email, newSite: { name, domain } } : { email, siteId })
    if (!created) return
    setName('')
    setDomain('')
    setEmail('')
    setSiteId(NEW_SITE)
  }

  return (
    <Panel title="Novo acesso">
      <p className="mb-3 text-xs text-muted-foreground">
        O cliente entra em /painel com o e-mail e uma senha gerada aqui, e vê somente o site escolhido.
      </p>
      <form onSubmit={submit} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Site">
          <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className={`${FIELD} cursor-pointer`}>
            <option value={NEW_SITE}>Cadastrar novo site</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </Field>
        {isNew && (
          <>
            <Field label="Nome do site">
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required placeholder="Padaria Central" className={FIELD} />
            </Field>
            <Field label="Domínio">
              <input value={domain} onChange={(e) => setDomain(e.target.value)} required autoCapitalize="none" placeholder="padariacentral.com.br" className={FIELD} />
            </Field>
          </>
        )}
        <Field label="E-mail do cliente">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={160} required placeholder="cliente@exemplo.com" className={FIELD} />
        </Field>
        <button
          type="submit"
          disabled={busy}
          className="h-9 cursor-pointer rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50 sm:justify-self-start"
        >
          Gerar acesso
        </button>
      </form>
    </Panel>
  )
}

function CredentialsCard({
  credentials,
  site,
  onClose,
}: {
  credentials: Credentials
  site: SiteOption | undefined
  onClose: () => void
}) {
  const message = [
    `Seu acesso ao painel de métricas${site ? ` do site ${site.name}` : ''}:`,
    `${window.location.origin}/painel`,
    `E-mail: ${credentials.email}`,
    `Senha: ${credentials.password}`,
  ].join('\n')

  return (
    <section className="rounded-xl border border-accent/50 bg-accent/10 p-4 md:p-5" aria-live="polite">
      <h2 className="text-sm font-semibold text-foreground">Acesso pronto para enviar</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Copie agora: a senha não aparece de novo. Se perder, gere outra em &quot;Nova senha&quot;.
      </p>
      <pre className="my-3 overflow-x-auto rounded-lg border border-border bg-background p-3 font-mono text-xs text-foreground">
        {message}
      </pre>
      <div className="flex flex-wrap gap-2">
        <CopyButton label="Copiar mensagem" text={message} />
        <button onClick={onClose} className={SMALL_BUTTON}>Já copiei, fechar</button>
      </div>
      {site && !site.views && (
        <div className="mt-4 border-t border-border pt-3">
          <p className="mb-2 text-xs text-muted-foreground">
            Falta instalar a coleta: cole esta linha no <code className="font-mono">&lt;head&gt;</code> de {site.host}.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="overflow-x-auto rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs whitespace-nowrap text-foreground">
              {installSnippet()}
            </code>
            <CopyButton label="Copiar script" text={installSnippet()} />
          </div>
        </div>
      )}
    </section>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs text-muted-foreground">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  )
}

function CopyButton({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      className={SMALL_BUTTON}
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setCopied(true)
          window.setTimeout(() => setCopied(false), 2000)
        })
      }}
    >
      {copied ? 'Copiado' : label}
    </button>
  )
}

/** Botão de ação sem volta: o primeiro clique pede confirmação. */
function ConfirmButton({
  label,
  confirmLabel,
  disabled,
  onConfirm,
}: {
  label: string
  confirmLabel: string
  disabled: boolean
  onConfirm: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  return (
    <button
      className={`${SMALL_BUTTON} ${confirming ? 'border-destructive text-destructive hover:text-destructive' : ''}`}
      disabled={disabled}
      onBlur={() => setConfirming(false)}
      onClick={() => {
        setConfirming(!confirming)
        if (confirming) onConfirm()
      }}
    >
      {confirming ? confirmLabel : label}
    </button>
  )
}
