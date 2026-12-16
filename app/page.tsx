import type { Metadata } from 'next'
import { HomeTabs } from '@/components/home-tabs'
import { JsonLd } from '@/components/json-ld'
import { homeJsonLd } from '@/lib/seo'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default function Home() {
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <HomeTabs />
    </>
  )
}
