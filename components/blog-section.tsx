'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Calendar, Clock, ArrowRight, Search, X } from 'lucide-react'
import { blogData } from '@/lib/portfolio-data'
import { getRelativeTime, formatDate } from '@/lib/utils'

const TAGS_VISIVEIS = 12

// Busca sem diferenciar maiúsculas nem acentos ("producao" encontra "produção")
function normalizar(texto: string) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

interface BlogSectionProps {
  data?: typeof blogData
}

export function BlogSection({ data = blogData }: BlogSectionProps) {
  const [busca, setBusca] = useState('')
  const [tagsSelecionadas, setTagsSelecionadas] = useState<string[]>([])
  const [mostrarTodasTags, setMostrarTodasTags] = useState(false)

  // Tags ordenadas pela quantidade de posts, as mais usadas primeiro
  const todasTags = useMemo(() => {
    const contagem = new Map<string, number>()
    data.posts.forEach((post) =>
      post.tags.forEach((tag) => contagem.set(tag, (contagem.get(tag) ?? 0) + 1)),
    )
    return [...contagem.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR'))
      .map(([tag, total]) => ({ tag, total }))
  }, [data.posts])

  const postsFiltrados = useMemo(() => {
    const termo = normalizar(busca.trim())
    return data.posts.filter((post) => {
      const casaBusca = !termo || normalizar(post.title).includes(termo)
      const casaTags =
        tagsSelecionadas.length === 0 || post.tags.some((tag) => tagsSelecionadas.includes(tag))
      return casaBusca && casaTags
    })
  }, [data.posts, busca, tagsSelecionadas])

  const alternarTag = (tag: string) =>
    setTagsSelecionadas((atual) =>
      atual.includes(tag) ? atual.filter((t) => t !== tag) : [...atual, tag],
    )

  const limparFiltros = () => {
    setBusca('')
    setTagsSelecionadas([])
  }

  // Tags selecionadas continuam visíveis mesmo com a lista recolhida
  const tagsExibidas = mostrarTodasTags
    ? todasTags
    : todasTags.filter((t, i) => i < TAGS_VISIVEIS || tagsSelecionadas.includes(t.tag))
  const temFiltro = busca.trim() !== '' || tagsSelecionadas.length > 0

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Título com a busca ao lado (empilha no celular) */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">Blog</h2>
          <div className="w-10 h-1 bg-accent rounded-full" />
        </div>
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar pelo título..."
            aria-label="Buscar posts pelo título"
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-colors"
          />
        </div>
      </div>

      {/* Filtro por tags */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por tags">
          {tagsExibidas.map(({ tag, total }) => {
            const ativa = tagsSelecionadas.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                onClick={() => alternarTag(tag)}
                aria-pressed={ativa}
                className={`text-xs px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                  ativa
                    ? 'bg-accent text-accent-foreground border-accent'
                    : 'bg-secondary text-muted-foreground border-border hover:border-accent hover:text-foreground'
                }`}
              >
                {tag} <span className="opacity-60">({total})</span>
              </button>
            )
          })}
          {todasTags.length > TAGS_VISIVEIS && (
            <button
              type="button"
              onClick={() => setMostrarTodasTags((v) => !v)}
              className="text-xs px-2 py-1 text-accent hover:underline cursor-pointer"
            >
              {mostrarTodasTags ? 'Mostrar menos' : `Ver todas (${todasTags.length})`}
            </button>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {postsFiltrados.length} {postsFiltrados.length === 1 ? 'post encontrado' : 'posts encontrados'}
          </span>
          {temFiltro && (
            <button
              type="button"
              onClick={limparFiltros}
              className="inline-flex items-center gap-1 text-accent hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      {postsFiltrados.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-10">
          Nenhum post encontrado com esses filtros.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {postsFiltrados.map((post) => (
          <Link href={`/blog/${post.slug}`} key={post.slug} className="group block h-full">
            <article className="bg-secondary rounded-xl md:rounded-2xl border border-border overflow-hidden group-hover:border-accent group-hover:shadow-lg group-hover:shadow-accent/10 transition-all duration-300 flex flex-col justify-between h-full">
              <div>
                <div className="aspect-video overflow-hidden bg-background">
                  <img
                    src={post.image || "/placeholder.svg"}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 md:p-5">
                  <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground mb-3">
                    <span className="px-2.5 md:px-3 py-0.5 md:py-1 bg-accent/10 text-accent rounded-full font-medium">
                      {post.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 md:w-3.5 md:h-3.5" />
                      {formatDate(post.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 md:w-3.5 md:h-3.5" />
                      {getRelativeTime(post.date)}
                    </span>
                  </div>
                  <h3 className="text-base md:text-lg font-semibold text-foreground mb-3 leading-tight group-hover:text-accent transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mb-4">{post.excerpt}</p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {post.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="text-xs px-2 py-0.5 md:py-1 bg-background rounded text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 md:px-5 md:pb-5 pt-0">
                <span className="inline-flex items-center gap-2 text-xs md:text-sm text-accent group-hover:gap-3 transition-all font-medium">
                  Ler mais
                  <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </span>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  )
}
