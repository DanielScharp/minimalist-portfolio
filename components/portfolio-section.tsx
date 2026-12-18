'use client'

import { useState } from 'react'
import { ExternalLink, Eye } from 'lucide-react'
import { portfolioData } from '@/lib/portfolio-data'

interface PortfolioSectionProps {
  data?: typeof portfolioData
}

export function PortfolioSection({ data = portfolioData }: PortfolioSectionProps) {
  const [activeFilter, setActiveFilter] = useState('all')

  const filteredProjects =
    activeFilter === 'all' ? data.projects : data.projects.filter((p) => p.category === activeFilter)

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">Portfólio</h2>
        <div className="w-10 h-1 bg-accent rounded-full mb-6" />
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2 md:gap-3">
        {data.categories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveFilter(category)}
            className={`px-4 md:px-5 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-medium capitalize transition-all ${
              activeFilter === category
                ? 'bg-accent text-accent-foreground shadow-lg shadow-accent/20'
                : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {filteredProjects.map((project) => (
          <article
            key={project.liveUrl}
            className="group relative flex flex-col bg-secondary rounded-xl md:rounded-2xl border border-border overflow-hidden transition-all duration-300 hover:border-accent hover:shadow-xl hover:shadow-accent/10 focus-within:border-accent"
          >
            {/* 16:9: os prints dos projetos devem ter essa proporção para aparecer inteiros */}
            <div className="relative aspect-video overflow-hidden bg-background">
              {/* Clickable image: opens the live site. Sits under the overlay; the overlay
                  lets clicks through except on its own buttons, so Git never triggers it. */}
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                aria-label={`Abrir o site ${project.title}`}
                className="block w-full h-full cursor-pointer touch-manipulation"
              >
                <img
                  src={project.image || "/placeholder.svg"}
                  alt={project.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </a>

              {/* Category Badge - Always visible */}
              <div className="pointer-events-none absolute top-3 right-3 md:top-4 md:right-4 px-2.5 md:px-3 py-1 md:py-1.5 bg-background/90 backdrop-blur-sm border border-border rounded-lg text-xs font-medium text-accent capitalize">
                {project.category}
              </div>

              {/* Hover overlay: only on devices with a real pointer (mouse/trackpad) */}
              <div className="pointer-events-none absolute inset-0 hidden flex-col justify-end p-4 md:p-6 bg-gradient-to-t from-background via-background/90 to-background/20 opacity-0 transition-opacity duration-300 [@media(hover:hover)]:flex group-hover:opacity-100 group-focus-within:opacity-100">
                <h3 className="text-lg md:text-xl font-bold text-foreground mb-4 translate-y-4 transition-transform duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0">
                  {project.title}
                </h3>
                <div className="translate-y-4 transition-transform duration-300 delay-75 group-hover:translate-y-0 group-focus-within:translate-y-0">
                  <ProjectActions project={project} />
                </div>
              </div>
            </div>

            {/* Always-visible info: touch devices (no hover) */}
            <div className="flex flex-1 flex-col gap-3 p-4 [@media(hover:hover)]:hidden">
              <div>
                <h3 className="text-base font-bold text-foreground">{project.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{project.description}</p>
              </div>
              <ProjectActions project={project} />
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

type Project = (typeof portfolioData.projects)[number]

function ProjectActions({ project }: { project: Project }) {
  return (
    <div className="flex gap-2 md:gap-3">
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Visitar ${project.title}`}
        className="pointer-events-auto inline-flex min-h-10 flex-1 sm:flex-none items-center justify-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium touch-manipulation transition-opacity hover:opacity-90 active:opacity-80"
      >
        <Eye className="w-4 h-4" />
        Visitar
      </a>
      {project.githubUrl && (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Código de ${project.title} no GitHub`}
          className="pointer-events-auto inline-flex min-h-10 flex-1 sm:flex-none items-center justify-center gap-2 px-4 py-2 bg-background border border-border text-foreground rounded-lg text-sm font-medium touch-manipulation transition-colors hover:bg-accent hover:text-accent-foreground hover:border-accent active:bg-accent active:text-accent-foreground"
        >
          <ExternalLink className="w-4 h-4" />
          Git
        </a>
      )}
    </div>
  )
}
