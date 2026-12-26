import { NEGOCIO } from './config'

// Aceita número, "22.00" ou "22,00" e sempre devolve número.
export function paraNumero(valor) {
  if (typeof valor === 'number') return valor
  const n = Number(String(valor ?? '').replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}

export function formatarPreco(valor) {
  return 'R$ ' + paraNumero(valor).toFixed(2).replace('.', ',')
}

const NOME_DO_TIPO = {
  retirar: 'Retirada no local',
  entregar: 'Entrega',
  agendar: 'Retirada agendada',
}

// Texto que o cliente envia pelo WhatsApp com o resumo do pedido.
export function montarMensagemWhatsApp(pedido) {
  const { tipo, modo = {}, pedido: itens = [], subtotal, taxaEntrega = 0, total } = pedido
  const linhas = []

  linhas.push(`*Novo pedido - ${NEGOCIO.nome}*`)
  linhas.push(`Tipo: ${NOME_DO_TIPO[tipo] ?? tipo}`)
  linhas.push(`Nome: ${modo.nome ?? ''}`)

  if (tipo === 'entregar') {
    linhas.push(`Endereço: ${modo.endereço}, ${modo.numero} - ${modo.bairro}`)
  }
  if (modo.metodo) {
    let pagamento = `Pagamento: ${modo.metodo}`
    if (modo.metodo === 'Dinheiro' && modo.troco) pagamento += ` (troco para R$ ${modo.troco})`
    linhas.push(pagamento)
  }
  if (tipo === 'agendar' && modo.hora) linhas.push(`Horário: ${modo.hora}`)
  if (modo.observaçao) linhas.push(`Obs. do pedido: ${modo.observaçao}`)

  linhas.push('')
  linhas.push('*Itens*')
  for (const item of itens) {
    linhas.push(`${item.multiplicador}x ${item.nome} - ${formatarPreco(item.preço)}`)
    if (item.extras?.length) linhas.push(`   + ${item.extras.join(', ')}`)
    if (item.removidos?.length) linhas.push(`   - Sem ${item.removidos.join(', sem ')}`)
    if (item.observaçao) linhas.push(`   Obs.: ${item.observaçao}`)
  }

  linhas.push('')
  const soma = subtotal ?? itens.reduce((t, i) => t + paraNumero(i.preço), 0)
  linhas.push(`Subtotal: ${formatarPreco(soma)}`)
  if (tipo === 'entregar') linhas.push(`Entrega: ${formatarPreco(taxaEntrega)}`)
  linhas.push(`*Total: ${formatarPreco(total)}*`)

  return linhas.join('\n')
}

export function linkWhatsApp(texto = '', numero = NEGOCIO.whatsapp) {
  const base = `https://wa.me/${numero}`
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base
}
