/** Injeta dados estruturados (schema.org) para Google e buscadores de IA. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Escapa "<" para que nenhum texto feche a tag <script> antes da hora
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
