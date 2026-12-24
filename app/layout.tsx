import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import Script from 'next/script'
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, SITE_URL } from '@/lib/seo'
import './globals.css'

const CLARITY_PROJECT_ID = 'zv0nfx0mt1'

// O painel fica de fora: mostra dados de clientes, que não devem ir para o Clarity.
const clarityScript = `
if(location.pathname.indexOf('/painel')!==0)(function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");
`

// Tags do Google: um contêiner para o Google Ads e outro para o Google Analytics.
// Os dois compartilham o mesmo dataLayer, inicializado uma única vez.
const GOOGLE_TAG_IDS = [
  'GTM-5MKS6SX8', // Google Ads
  'GTM-K4HFMV34', // Google Analytics
]
const googleTagScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
`

const poppins = Poppins({ 
  subsets: ["latin"],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins'
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | Daniel Scharp',
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  applicationName: 'Daniel Scharp',
  authors: [{ name: 'Daniel Scharp', url: SITE_URL }],
  creator: 'Daniel Scharp',
  publisher: 'Daniel Scharp',
  category: 'technology',
  openGraph: {
    type: 'profile',
    locale: 'pt_BR',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    firstName: 'Daniel',
    lastName: 'Scharp',
    username: 'danielscharp',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512x512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: { url: '/apple-icon.png', sizes: '180x180' },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <head>
        {/* Tags do Google (Google Ads e Google Analytics) */}
        {GOOGLE_TAG_IDS.map((id) => (
          <script
            key={id}
            async
            src={`https://www.googletagmanager.com/gtm.js?id=${id}`}
          />
        ))}
        <script dangerouslySetInnerHTML={{ __html: googleTagScript }} />
        {/* Microsoft Clarity: mapas de calor e gravações de sessão */}
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{ __html: clarityScript }}
        />
      </head>
      <body className={`${poppins.className} font-sans antialiased`}>
        {children}
        <Analytics />
        {/* Central de métricas própria (cliques, rolagem e gravação de sessão) */}
        <Script src="/t.js" strategy="afterInteractive" />
      </body>
    </html>
  )
}
