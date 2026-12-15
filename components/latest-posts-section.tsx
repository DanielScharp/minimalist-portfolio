import Link from "next/link"
import { ArrowRight, Calendar } from "lucide-react"
import { blogData, type BlogPost } from "@/lib/portfolio-data"
import { formatDate } from "@/lib/utils"
import { DraggableMarquee } from "./draggable-marquee"

interface LatestPostsSectionProps {
  posts?: BlogPost[]
  limit?: number
}

export function LatestPostsSection({ posts = blogData.posts, limit = 6 }: LatestPostsSectionProps) {
  const latestPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit)

  if (latestPosts.length === 0) return null

  return (
    <div>
      <h3 className="text-xl md:text-2xl font-bold text-foreground mb-6">Últimos posts do blog</h3>
      <DraggableMarquee speed={40} gap="gap-3 md:gap-4" pauseOnHover>
        {latestPosts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            draggable={false}
            className="group flex-shrink-0 w-72 md:w-80 flex flex-col bg-secondary rounded-xl md:rounded-2xl border border-border overflow-hidden hover:border-accent hover:shadow-lg hover:shadow-accent/10 transition-all duration-300"
          >
            <div className="aspect-video overflow-hidden bg-background">
              <img
                src={post.image || "/placeholder.svg"}
                alt=""
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="flex flex-col flex-1 p-4 md:p-5">
              <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground mb-3">
                <span className="px-2.5 py-0.5 bg-accent/10 text-accent rounded-full font-medium">
                  {post.category}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formatDate(post.date)}
                </span>
              </div>
              <h4 className="text-sm md:text-base font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-accent transition-colors">
                {post.title}
              </h4>
              <span className="mt-auto pt-4 inline-flex items-center gap-2 text-xs md:text-sm text-accent font-medium group-hover:gap-3 transition-all">
                Ler post
                <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </span>
            </div>
          </Link>
        ))}
      </DraggableMarquee>
    </div>
  )
}
