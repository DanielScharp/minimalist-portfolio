import type { Metadata } from 'next'
import { AnalyticsDashboard } from '@/components/analytics/dashboard'
import { ThemeToggle } from '@/components/theme-toggle'
import { DEMO_SITE } from '@/lib/analytics/demo'

export const metadata: Metadata = {
  title: 'Demonstração do painel de métricas',
  description: 'Veja como o dono de um site acompanha visitas, contatos e mapas de calor. Dados fictícios.',
  robots: { index: false, follow: false },
}

export default function PainelDemoPage() {
  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 md:p-6 lg:p-10">
      <div className="fixed top-4 right-4 md:top-6 md:right-6 z-50">
        <ThemeToggle />
      </div>
      <AnalyticsDashboard access={{ role: 'demo', site: DEMO_SITE.id }} />
    </div>
  )
}
