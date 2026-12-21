import type { Metadata } from 'next'
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import { notFound } from 'next/navigation'
import { Proposta } from '@/components/orcamento/proposta'
import { buscarOrcamento } from '@/lib/orcamentos'
import './proposta.css'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jakarta' })
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800', '900'], variable: '--font-inter' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-mono' })

// Página privada: só quem tem o link com o id abre. Nada de indexação, e o id não vaza em links externos
// ('same-origin' só manda o endereço para o próprio site, como nos envios da central de métricas).
export const metadata: Metadata = {
  title: { absolute: 'Proposta comercial | Daniel Scharp' },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: 'same-origin',
}

export default async function OrcamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ [chave: string]: string | string[] | undefined }>
}) {
  const { id } = await searchParams
  const orcamento = buscarOrcamento(typeof id === 'string' ? id : undefined)
  if (!orcamento) notFound()

  // data-analytics-view separa cada orçamento na central de métricas (/painel).
  return (
    <main data-analytics-view={id} className={`orc-page${orcamento.marcaCliente ? ` orc-${orcamento.marcaCliente.tema}` : ''} ${jakarta.variable} ${inter.variable} ${mono.variable}`}>
      <Proposta o={orcamento} />
    </main>
  )
}
