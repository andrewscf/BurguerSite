import './globals.css'
import { Inter } from 'next/font/google'
import { NEGOCIO, HORARIOS } from '../lib/config'

const inter = Inter({ subsets: ['latin'] })

const DIAS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Ajuda o Google a mostrar a loja (nome, telefone e horários) nos resultados de busca.
const dadosEstruturados = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: NEGOCIO.nome,
  servesCuisine: ['Hambúrguer', 'Hot dog'],
  telephone: `+${NEGOCIO.whatsapp}`,
  openingHoursSpecification: HORARIOS.flatMap((horario, dia) =>
    horario ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: DIAS_EN[dia], opens: horario.abre, closes: horario.fecha }] : []
  ),
}

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://burguer-site.vercel.app'

export const metadata = {
  metadataBase: new URL(SITE),
  applicationName: NEGOCIO.nome,
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: { capable: true, title: NEGOCIO.nome, statusBarStyle: 'default' },
  alternates: { canonical: '/' },
  // Na cópia de reserva (BLOQUEAR_INDEXACAO=1) pede aos buscadores que não indexem.
  ...(process.env.BLOQUEAR_INDEXACAO === '1' ? { robots: { index: false, follow: false } } : {}),
  title: `${NEGOCIO.nome} | Cardápio e pedidos online`,
  description: `Peça hambúrgueres, hot dogs e porções da ${NEGOCIO.nome} para entrega ou retirada.`,
  themeColor: '#17120D',
  // O visual foi pensado só para o modo claro: pede ao navegador para não escurecer o site.
  other: { 'color-scheme': 'only light' },
  openGraph: {
    title: `${NEGOCIO.nome} | Cardápio e pedidos online`,
    description: 'Faça seu pedido pelo celular em poucos toques.',
    locale: 'pt_BR',
    type: 'website',
    siteName: NEGOCIO.nome,
    url: '/',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: NEGOCIO.nome }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados).replace(/</g, '\\u003c') }}
        />
        {children}
      </body>
    </html>
  )
}
