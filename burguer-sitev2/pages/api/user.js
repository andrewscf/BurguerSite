import { kv } from '@vercel/kv'
import { timingSafeEqual } from 'crypto'

// O painel de pedidos mostra nome e endereço de clientes, então exige senha.
// Defina ADMIN_PASSWORD nas variáveis de ambiente da Vercel.
function senhaValida(recebida) {
  const esperada = process.env.ADMIN_PASSWORD
  if (!esperada || typeof recebida !== 'string') return false
  const a = Buffer.from(recebida)
  const b = Buffer.from(esperada)
  return a.length === b.length && timingSafeEqual(a, b)
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Método não permitido.' })
  }
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Painel desativado: defina ADMIN_PASSWORD.' })
  }
  if (!senhaValida(req.headers['x-admin-key'])) {
    return res.status(401).json({ error: 'Senha incorreta.' })
  }

  try {
    const dados = await kv.hgetall('pedidos')
    const lista = Array.isArray(dados?.pedido) ? dados.pedido : []
    const pedidos = lista
      .map((item) => {
        if (typeof item !== 'string') return item
        try {
          return JSON.parse(item)
        } catch {
          return null
        }
      })
      .filter(Boolean)

    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json({ pedido: pedidos })
  } catch (error) {
    console.error('Erro ao ler pedidos:', error)
    return res.status(500).json({ error: 'Não foi possível carregar os pedidos.' })
  }
}
