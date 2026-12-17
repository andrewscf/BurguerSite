import './globals.css'
import { Inter } from 'next/font/google'
import { NEGOCIO } from '../lib/config'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: `${NEGOCIO.nome} | Cardápio e pedidos online`,
  description: `Peça hambúrgueres, hot dogs e porções da ${NEGOCIO.nome} para entrega ou retirada.`,
  themeColor: '#17120D',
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
      <body className={inter.className}>{children}</body>
    </html>
  )
}
