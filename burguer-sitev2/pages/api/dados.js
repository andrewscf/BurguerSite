import { sql } from '@vercel/postgres';

// Id vindo do banco pode ser número ou texto; ordena de forma estável (itens sem id numérico mantêm a ordem).
const porId = (a, b) => (Number(a.id) - Number(b.id)) || 0

// Converte a coluna de lista (texto separado por vírgula, JSON ou array do Postgres) em array.
function comoLista(valor) {
  if (Array.isArray(valor)) return valor
  if (typeof valor !== 'string') return []
  const texto = valor.trim()
  if (texto.startsWith('[')) {
    try { return JSON.parse(texto) } catch { /* segue como texto */ }
  }
  return texto
    .replace(/^\{|\}$/g, '')
    .split(/[,;\n]/)
    .map((parte) => parte.replace(/^"|"$/g, '').trim())
    .filter(Boolean)
}

// Deixa as linhas dos X no mesmo formato dos burguers (descri e ingred), seja qual for o nome da coluna.
function normalizarXis(linha) {
  return {
    ...linha,
    descri: linha.descri ?? linha.descricao ?? linha['descrição'] ?? '',
    ingred: comoLista(linha.ingred ?? linha.ingredientes),
  }
}

// A tabela "X" pode ter sido criada com ou sem aspas (x ou "X"); tenta as duas.
// Se não existir, o cardápio continua funcionando, só sem os X.
async function lerXis() {
  let linhas
  try {
    linhas = (await sql`SELECT * FROM x`).rows
  } catch {
    try {
      linhas = (await sql`SELECT * FROM "X"`).rows
    } catch (erro) {
      console.error('Tabela dos X indisponível:', erro)
      return []
    }
  }
  return linhas.map(normalizarXis).sort(porId)
}

export default async function handler(request, response) {
  try {
    // As cinco consultas rodam ao mesmo tempo (antes eram uma após a outra).
    const [burguer, dogs, bebidas, porcao, imagens, xis] = await Promise.all([
      sql`SELECT * FROM burguer`,
      sql`SELECT * FROM dogs`,
      sql`SELECT * FROM bebidas`,
      sql`SELECT * FROM porçao`,
      sql`SELECT * FROM Imagens`,
      lerXis(),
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
      xis,
    });
  } catch (error) {
    console.error('Erro ao ler o cardápio:', error)
    return response.status(500).json({ error: 'Não foi possível carregar o cardápio.' });
  }
}
