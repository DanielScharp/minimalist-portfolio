import type { MetadataRoute } from 'next'
import { blogData } from '@/lib/portfolio-data'
import { SITE_URL, postUrl, toIsoDate } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  const latestPost = blogData.posts.reduce(
    (latest, post) => (post.date > latest ? post.date : latest),
    blogData.posts[0]?.date ?? '',
  )

  return [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
    {
      url: `${SITE_URL}/blog`,
      lastModified: latestPost ? new Date(toIsoDate(latestPost)) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...blogData.posts.map((post) => ({
      url: postUrl(post),
      lastModified: new Date(toIsoDate(post.date)),
      changeFrequency: 'yearly' as const,
      priority: 0.7,
    })),
  ]
}
