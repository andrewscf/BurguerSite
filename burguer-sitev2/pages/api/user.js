import { sql } from '@vercel/postgres'
import { timingSafeEqual } from 'crypto'
import { garantirTabela } from '../../lib/pedidosDb'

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
  return new Date(valor).toISOString()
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
    // GET /api/user                    -> todos os pedidos, do mais antigo ao mais novo (painel /pedidos)
    // GET /api/user?desde=<data ISO>   -> só os criados depois dessa data (app de impressão)
    if (req.method === 'GET') {
      let desde = null
      if (req.query.desde !== undefined) {
        desde = lerData(req.query.desde)
        if (!desde) return res.status(400).json({ error: 'Parâmetro "desde" inválido.' })
      }
      await garantirTabela()
      const { rows } = desde
        ? await sql`SELECT dados FROM pedidos WHERE criado_em > ${desde}::timestamptz ORDER BY criado_em ASC`
        : await sql`SELECT dados FROM pedidos ORDER BY criado_em ASC`
      return res.status(200).json({ pedido: rows.map((r) => r.dados) })
    }

    // DELETE /api/user?ate=<data ISO>  -> apaga os pedidos criados até essa data (inclusive).
    // Pedidos mais novos continuam guardados.
    const ate = lerData(req.query.ate)
    if (!ate) return res.status(400).json({ error: 'Informe "ate" com uma data válida.' })
    await garantirTabela()
    const resultado = await sql`DELETE FROM pedidos WHERE criado_em <= ${ate}::timestamptz`
    const { rows } = await sql`SELECT count(*)::int AS total FROM pedidos`
    return res.status(200).json({ removidos: resultado.rowCount, restantes: rows[0].total })
  } catch (error) {
    console.error('Erro nos pedidos:', error)
    return res.status(500).json({ error: 'Não foi possível processar os pedidos.' })
  }
}
