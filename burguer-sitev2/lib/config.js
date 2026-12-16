// Dados do negócio em um só lugar.
// Edite aqui e o site inteiro (home, sacola, WhatsApp, horários) acompanha.

export const NEGOCIO = {
  nome: 'Sua Hamburgueria', // TODO: troque pelo nome real da loja
  // Formato internacional, só dígitos: 55 (Brasil) + DDD + número.
  whatsapp: '5551992935657',
  instagram: '', // ex.: 'https://instagram.com/suahamburgueria'
  facebook: '', // ex.: 'https://facebook.com/suahamburgueria'
}

// 0 = domingo ... 6 = sábado. Use null para dia fechado.
export const HORARIOS = [
  { abre: '17:00', fecha: '23:30' }, // domingo
  null, // segunda
  { abre: '17:00', fecha: '23:30' }, // terça
  { abre: '17:00', fecha: '23:30' }, // quarta
  { abre: '17:00', fecha: '23:30' }, // quinta
  { abre: '17:00', fecha: '23:30' }, // sexta
  { abre: '17:00', fecha: '23:30' }, // sábado
]

export const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

// Taxa de entrega por bairro (R$). A tela "Taxas de entrega" e o formulário
// da sacola leem desta mesma lista.
export const BAIRROS = [
  { nome: 'Bela Vista', taxa: 7 },
  { nome: 'Centro', taxa: 7 },
  { nome: 'Cidade Alta', taxa: 7 },
  { nome: 'Cidade Baixa', taxa: 7 },
  { nome: 'Poço 5', taxa: 7 },
  { nome: 'Vila Julieta', taxa: 7 },
  { nome: 'Vila Motta', taxa: 7 },
  { nome: 'Vila Nova', taxa: 7 },
  { nome: 'Charrua', taxa: 8 },
  { nome: 'São José', taxa: 8 },
  { nome: 'Regilney', taxa: 8 },
  { nome: 'R1', taxa: 10 },
  { nome: 'Santo Antônio', taxa: 12 },
]

export const FORMAS_PAGAMENTO = ['Cartão', 'Dinheiro', 'Pix']

export function taxaDoBairro(nome) {
  const bairro = BAIRROS.find((b) => b.nome === nome)
  return bairro ? bairro.taxa : 0
}
