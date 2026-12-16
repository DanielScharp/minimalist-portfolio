import { blogData } from '@/lib/portfolio-data'
import { OG_SIZE, renderOgImage } from '@/lib/og-image'

export const alt = 'Artigo do blog de Daniel Scharp'
export const size = OG_SIZE
export const contentType = 'image/png'

export function generateStaticParams() {
  return blogData.posts.map((post) => ({ slug: post.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = blogData.posts.find((p) => p.slug === slug)

  return renderOgImage({
    eyebrow: post ? `Blog · ${post.category}` : 'Blog',
    title: post?.title ?? 'Blog de Daniel Scharp',
    subtitle: 'por Daniel Scharp, desenvolvedor full-stack',
  })
}
