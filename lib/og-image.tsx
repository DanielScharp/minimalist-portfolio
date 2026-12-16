import { ImageResponse } from 'next/og'

export const OG_SIZE = { width: 1200, height: 630 }

/** Imagem de compartilhamento (LinkedIn, WhatsApp, Google Discover) no estilo escuro do site. */
export function renderOgImage({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: 'linear-gradient(135deg, #0f0f12 0%, #1b1b22 100%)',
          color: '#f5f5f5',
        }}
      >
        <div style={{ display: 'flex', fontSize: 28, color: '#3b82f6', letterSpacing: 2, textTransform: 'uppercase' }}>
          {eyebrow}
        </div>
        <div style={{ display: 'flex', fontSize: title.length > 70 ? 52 : 64, fontWeight: 700, lineHeight: 1.15 }}>
          {title}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 28 }}>
          <div style={{ display: 'flex', color: '#a1a1aa' }}>{subtitle}</div>
          <div style={{ display: 'flex', color: '#3b82f6' }}>danielscharp.com.br</div>
        </div>
      </div>
    ),
    OG_SIZE,
  )
}
