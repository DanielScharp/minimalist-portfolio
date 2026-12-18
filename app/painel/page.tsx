import type { Metadata } from 'next'
import { AnalyticsDashboard } from '@/components/analytics/dashboard'
import { LoginForm } from '@/components/analytics/login-form'
import { ThemeToggle } from '@/components/theme-toggle'
import { isAuthenticated } from '@/lib/analytics/auth'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Painel de métricas',
  robots: { index: false, follow: false },
}

export default async function PainelPage() {
  const authenticated = await isAuthenticated()

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 md:p-6 lg:p-10">
      <div className="fixed top-4 right-4 md:top-6 md:right-6 z-50">
        <ThemeToggle />
      </div>
      {authenticated ? <AnalyticsDashboard /> : <LoginForm />}
    </div>
  )
}
