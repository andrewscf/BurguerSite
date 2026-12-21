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

export const metadata = {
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
  },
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
