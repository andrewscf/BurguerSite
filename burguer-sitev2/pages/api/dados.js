import { sql } from '@vercel/postgres';

// Id vindo do banco pode ser número ou texto; ordena de forma estável (itens sem id numérico mantêm a ordem).
const porId = (a, b) => (Number(a.id) - Number(b.id)) || 0

export default async function handler(request, response) {
  try {
    // As cinco consultas rodam ao mesmo tempo (antes eram uma após a outra).
    const [burguer, dogs, bebidas, porcao, imagens] = await Promise.all([
      sql`SELECT * FROM burguer`,
      sql`SELECT * FROM dogs`,
      sql`SELECT * FROM bebidas`,
      sql`SELECT * FROM porçao`,
      sql`SELECT * FROM Imagens`,
    ])

    // O cardápio muda pouco: a Vercel guarda a resposta por 1 minuto e, depois disso,
    // ainda entrega a versão anterior por até 5 minutos enquanto busca a nova.
    response.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')

    return response.status(200).json({
      burguer: [...burguer.rows].sort(porId),
      dogs: [...dogs.rows].sort(porId),
      bebidas: [...bebidas.rows].sort(porId),
      porcao: [...porcao.rows].sort(porId),
      imagens: imagens.rows,
    });
  } catch (error) {
    console.error('Erro ao ler o cardápio:', error)
    return response.status(500).json({ error: 'Não foi possível carregar o cardápio.' });
  }
}
