// Dados do negócio em um só lugar.
// Edite aqui e o site inteiro (home, sacola, WhatsApp, horários) acompanha.

export const NEGOCIO = {
  nome: "Batatão's",
  subtitulo: 'Burguer & Hot Dog',
  chamada: 'Burguer e hot dog feitos na hora',
  subchamada: 'Monte do seu jeito, retire na loja ou receba em casa.',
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
  { nome: 'Medianeira', taxa: 7 },
  { nome: 'Poço 5', taxa: 7 },
  { nome: 'Vila Julieta', taxa: 7 },
  { nome: 'Vila Motta', taxa: 8 },
  { nome: 'Vila Nova', taxa: 7 },
  { nome: 'Charrua', taxa: 10 },
  { nome: 'São José', taxa: 8 },
  { nome: 'Roberto Cardoso', taxa: 8 },
  { nome: 'Regilney', taxa: 10 },
  { nome: 'R1', taxa: 10 },
  { nome: 'Santo Antônio', taxa: 14 },
  { nome: 'Jsl (Cemitério)', taxa: 10 },
  { nome: 'Tupã', taxa: 10 },
  { nome: 'Custódio', taxa: 10 },
  { nome: 'Copelmi', taxa: 14 },
  { nome: 'Minas do Leão', taxa: 20 },
  { nome: 'Fagundes', taxa: 20 },
  { nome: 'Jsl BR', taxa: 30 },
]

export const FORMAS_PAGAMENTO = ['Cartão', 'Dinheiro', 'Pix']

export function taxaDoBairro(nome) {
  const bairro = BAIRROS.find((b) => b.nome === nome)
  return bairro ? bairro.taxa : 0
}

// Produtos em destaque na home ("Mais pedidos").
// categoria: 'burguer' | 'dog' | 'porcao'. id: o id do produto no banco de dados.
export const DESTAQUES = [
  { categoria: 'burguer', id: 1 }, // Clássico
  { categoria: 'burguer', id: 2 }, // Duplo
  { categoria: 'porcao', id: 5 }, // Porção especial G
]

// Preencha para exibir os atalhos "Promoções do dia" e "Opções vegetarianas" na home.
// Enquanto estiverem vazias, os atalhos ficam escondidos (evita telas "em breve").
// Exemplo: { titulo: 'Combo Clássico + refri', descricao: 'R$ 29,90 de terça a quinta' }
export const PROMOCOES = []
export const VEGETARIANOS = []
