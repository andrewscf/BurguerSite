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

// Data ISO válida (ex.: 2026-12-17T14:00:00.000Z) ou null.
function lerData(valor) {
  if (typeof valor !== 'string' || Number.isNaN(Date.parse(valor))) return null
  return valor
}

async function lerPedidos() {
  const dados = await kv.hgetall('pedidos')
  const lista = Array.isArray(dados?.pedido) ? dados.pedido : []
  return lista
    .map((item) => {
      if (typeof item !== 'string') return item
      try {
        return JSON.parse(item)
      } catch {
        return null
      }
    })
    .filter(Boolean)
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'DELETE') {
    res.setHeader('Allow', 'GET, DELETE')
    return res.status(405).json({ error: 'Método não permitido.' })
  }
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Painel desativado: defina ADMIN_PASSWORD.' })
  }
  if (!senhaValida(req.headers['x-admin-key'])) {
    return res.status(401).json({ error: 'Senha incorreta.' })
  }

  res.setHeader('Cache-Control', 'no-store')

  try {
    const pedidos = await lerPedidos()

    // GET /api/user                    -> todos os pedidos (painel /pedidos do site)
    // GET /api/user?desde=<data ISO>   -> só os pedidos criados depois dessa data (app de impressão)
    if (req.method === 'GET') {
      if (req.query.desde === undefined) return res.status(200).json({ pedido: pedidos })

      const desde = lerData(req.query.desde)
      if (!desde) return res.status(400).json({ error: 'Parâmetro "desde" inválido.' })
      const novos = pedidos.filter((p) => typeof p.criadoEm === 'string' && p.criadoEm > desde)
      return res.status(200).json({ pedido: novos })
    }

    // DELETE /api/user?ate=<data ISO>  -> apaga os pedidos criados até essa data (inclusive),
    // e também os antigos que não têm data. Pedidos mais novos continuam guardados.
    const ate = lerData(req.query.ate)
    if (!ate) return res.status(400).json({ error: 'Informe "ate" com uma data válida.' })
    const restantes = pedidos.filter((p) => typeof p.criadoEm === 'string' && p.criadoEm > ate)
    await kv.hset('pedidos', { pedido: restantes.map((p) => JSON.stringify(p)) })
    return res.status(200).json({ removidos: pedidos.length - restantes.length, restantes: restantes.length })
  } catch (error) {
    console.error('Erro nos pedidos:', error)
    return res.status(500).json({ error: 'Não foi possível processar os pedidos.' })
  }
}
