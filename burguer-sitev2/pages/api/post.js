import { sql } from '@vercel/postgres'
import { randomUUID } from 'crypto'
import { garantirTabela } from '../../lib/pedidosDb'

const TIPOS = ['retirar', 'entregar', 'agendar']
const MAX_PEDIDOS_GUARDADOS = 500
const MAX_BYTES = 20000

const texto = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const numero = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN)

// Aceita o corpo como objeto (Content-Type: application/json) ou como texto.
function lerCorpo(body) {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body)
    } catch {
      return null
    }
  }
  return body
}

function limparItem(item) {
  return {
    nome: texto(item?.nome),
    multiplicador: Math.max(1, Math.min(99, Math.trunc(numero(item?.multiplicador)) || 1)),
    extras: Array.isArray(item?.extras) ? item.extras.slice(0, 20).map((e) => texto(e, 60)) : [],
    removidos: Array.isArray(item?.removidos) ? item.removidos.slice(0, 20).map((e) => texto(e, 60)) : [],
    observaçao: texto(item?.observaçao, 300),
    preço: numero(item?.preço),
  }
}

function limparModo(modo) {
  return {
    nome: texto(modo?.nome, 80),
    observaçao: texto(modo?.observaçao, 300),
    endereço: texto(modo?.endereço),
    numero: texto(modo?.numero, 20),
    bairro: texto(modo?.bairro, 80),
    metodo: texto(modo?.metodo, 30),
    troco: texto(modo?.troco, 20),
    hora: texto(modo?.hora, 10),
  }
}

// Devolve { erro } ou { pedido } já higienizado.
export function validarPedido(corpo) {
  if (!corpo || typeof corpo !== 'object') return { erro: 'Pedido inválido.' }
  if (!TIPOS.includes(corpo.tipo)) return { erro: 'Escolha como receber o pedido.' }
  if (!Array.isArray(corpo.pedido) || corpo.pedido.length === 0) return { erro: 'A sacola está vazia.' }
  if (corpo.pedido.length > 50) return { erro: 'Pedido com itens demais.' }

  const itens = corpo.pedido.map(limparItem)
  if (itens.some((i) => !i.nome || !(i.preço >= 0))) return { erro: 'Há um item inválido no pedido.' }

  const modo = limparModo(corpo.modo)
  if (!modo.nome) return { erro: 'Informe seu nome.' }
  if (corpo.tipo === 'entregar' && (!modo.endereço || !modo.numero || !modo.bairro)) {
    return { erro: 'Preencha endereço, número e bairro.' }
  }
  if (corpo.tipo === 'agendar' && !modo.hora) return { erro: 'Informe o horário.' }

  const subtotal = itens.reduce((t, i) => t + i.preço, 0)
  const taxaInformada = numero(corpo.taxaEntrega)
  const taxa = Number.isNaN(taxaInformada) ? 0 : taxaInformada
  const total = numero(corpo.total)
  if (!(total > 0)) return { erro: 'Total inválido.' }
  // Só confere a soma quando o cliente envia a taxa separada (versões antigas do site não enviam).
  if (!Number.isNaN(taxaInformada) && Math.abs(subtotal + taxa - total) > 0.01) {
    return { erro: 'O total não confere com os itens.' }
  }

  return { pedido: { tipo: corpo.tipo, modo, pedido: itens, subtotal, taxaEntrega: taxa, total } }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Método não permitido.' })
  }

  const corpo = lerCorpo(req.body)
  if (JSON.stringify(corpo ?? '').length > MAX_BYTES) {
    return res.status(413).json({ error: 'Pedido grande demais.' })
  }

  const { erro, pedido } = validarPedido(corpo)
  if (erro) return res.status(400).json({ error: erro })

  try {
    const registro = { ...pedido, id: randomUUID(), criadoEm: new Date().toISOString() }
    await garantirTabela()
    await sql`INSERT INTO pedidos (id, criado_em, dados)
              VALUES (${registro.id}, ${registro.criadoEm}::timestamptz, ${JSON.stringify(registro)}::jsonb)`
    // Mantém só os últimos pedidos guardados.
    await sql`DELETE FROM pedidos WHERE id IN (
                SELECT id FROM pedidos ORDER BY criado_em DESC OFFSET ${MAX_PEDIDOS_GUARDADOS})`

    return res.status(201).json({ message: 'Pedido registrado.', id: registro.id })
  } catch (error) {
    console.error('Erro ao salvar pedido:', error)
    return res.status(500).json({ error: 'Não foi possível registrar o pedido.' })
  }
}
