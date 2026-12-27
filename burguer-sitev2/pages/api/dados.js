import { lerCardapio } from '../../lib/cardapio'

export default async function handler(request, response) {
  try {
    const cardapio = await lerCardapio()

    // O cardápio muda pouco: a Vercel guarda a resposta por 1 minuto e, depois disso,
    // ainda entrega a versão anterior por até 5 minutos enquanto busca a nova.
    response.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')

    return response.status(200).json(cardapio)
  } catch (error) {
    console.error('Erro ao ler o cardápio:', error)
    return response.status(500).json({ error: 'Não foi possível carregar o cardápio.' })
  }
}
