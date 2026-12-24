/**
 * Reconhece os contatos gerados pelo site: cliques em WhatsApp, telefone e
 * e-mail, e envio de formulários. Guarda só o canal, nunca o número, o
 * endereço ou o que foi escrito.
 *
 * Ajuste no HTML, quando a detecção automática não bastar:
 *   data-contact="whatsapp|phone|email|form" num elemento ou formulário conta como contato;
 *   data-contact="off" faz não contar.
 */
export type ContactKind = 'whatsapp' | 'phone' | 'email' | 'form'

const KINDS: ContactKind[] = ['whatsapp', 'phone', 'email', 'form']
const ATTR = 'data-contact'

/** undefined: sem marcação (vale a detecção); null: marcado para não contar. */
function markedKind(element: Element | null): ContactKind | null | undefined {
  if (!element) return undefined
  const value = element.getAttribute(ATTR) as ContactKind
  return KINDS.includes(value) ? value : null
}

/** Links de compartilhar (WhatsApp sem número, e-mail sem destinatário) não são contato. */
export function contactFromUrl(url: string): ContactKind | null {
  if (/^tel:./i.test(url)) return 'phone'
  if (/^mailto:[^?]/i.test(url)) return 'email'
  if (/^(https?:)?\/\/(www\.)?wa\.me\/(\+?\d|message\/)/i.test(url)) return 'whatsapp'
  if (/^((https?:)?\/\/(api|web)\.whatsapp\.com\/|whatsapp:\/\/)send\/?\?(.*&)?phone=\+?\d/i.test(url)) return 'whatsapp'
  return null
}

export function contactFromClick(target: Element | null): ContactKind | null {
  const marked = markedKind(target?.closest?.(`[${ATTR}]:not(form)`) ?? null)
  if (marked !== undefined) return marked
  const href = target?.closest?.('a[href]')?.getAttribute('href')
  return href ? contactFromUrl(href.trim()) : null
}

/** Formulário de contato: pede e-mail, telefone ou mensagem. Login e busca ficam de fora. */
export function contactFromForm(form: Element | null): ContactKind | null {
  if (!form) return null
  const marked = markedKind(form.hasAttribute(ATTR) ? form : null)
  if (marked !== undefined) return marked
  if (form.querySelector('input[type="password"]')) return null
  return form.querySelector('input[type="email"], input[type="tel"], textarea') ? 'form' : null
}
