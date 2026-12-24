/** Canais de contato registrados pela coleta (analytics-client/contacts.ts). */
export const CONTACT_KINDS = ['whatsapp', 'phone', 'email', 'form'] as const
export type ContactKind = (typeof CONTACT_KINDS)[number]

export const CONTACT_LABELS: Record<ContactKind, string> = {
  whatsapp: 'WhatsApp',
  phone: 'Telefone',
  email: 'E-mail',
  form: 'Formulário',
}
