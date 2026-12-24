'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock } from 'lucide-react'

export function LoginForm() {
  const router = useRouter()
  const [asAdmin, setAsAdmin] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/analytics/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(asAdmin ? { password } : { email, password }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(data.message || 'Não foi possível entrar.')
        return
      }
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto mt-24 max-w-sm rounded-2xl border border-border bg-card p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
          <Lock className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-foreground">Painel de métricas</h1>
          <p className="text-sm text-muted-foreground">Acesso restrito</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        {!asAdmin && (
          <>
            <label htmlFor="analytics-email" className="sr-only">E-mail</label>
            <input
              id="analytics-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
              required
            />
          </>
        )}
        <label htmlFor="analytics-password" className="sr-only">Senha</label>
        <input
          id="analytics-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Senha"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
          required
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full cursor-pointer rounded-lg bg-accent px-3 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
        <button
          type="button"
          onClick={() => {
            setAsAdmin(!asAdmin)
            setError(null)
          }}
          className="w-full cursor-pointer text-center text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {asAdmin ? 'Entrar como cliente' : 'Entrar como administrador'}
        </button>
      </form>
    </div>
  )
}
