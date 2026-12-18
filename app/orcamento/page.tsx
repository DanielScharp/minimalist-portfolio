import type { Metadata } from 'next'
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import { notFound } from 'next/navigation'
import { Proposta } from '@/components/orcamento/proposta'
import { buscarOrcamento } from '@/lib/orcamentos'
import './proposta.css'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jakarta' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-mono' })

// Página privada: só quem tem o link com o id abre. Nada de indexação, e o id não vaza em links externos.
export const metadata: Metadata = {
  title: { absolute: 'Proposta comercial | Daniel Scharp' },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: 'no-referrer',
}

export default async function OrcamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ [chave: string]: string | string[] | undefined }>
}) {
  const { id } = await searchParams
  const orcamento = buscarOrcamento(typeof id === 'string' ? id : undefined)
  if (!orcamento) notFound()

  return (
    <main className={`orc-page ${jakarta.variable} ${mono.variable}`}>
      <Proposta o={orcamento} />
    </main>
  )
}
