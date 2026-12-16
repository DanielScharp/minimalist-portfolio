import { OG_SIZE, renderOgImage } from '@/lib/og-image'

export const alt = 'Daniel Scharp, desenvolvedor full-stack em São Paulo'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return renderOgImage({
    eyebrow: 'Desenvolvedor Full-Stack · Programador',
    title: 'Daniel Scharp: criação de sites, sistemas web e APIs',
    subtitle: 'React · Next.js · TypeScript · C# · .NET',
  })
}
