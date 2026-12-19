import { sql } from '@vercel/postgres'

// Os pedidos ficam numa tabela "pedidos" do mesmo Postgres do cardápio.
// A tabela é criada sozinha na primeira vez que for usada.
let pronta = null

export function garantirTabela() {
  if (!pronta) {
    pronta = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS pedidos (
        id text PRIMARY KEY,
        criado_em timestamptz NOT NULL,
        dados jsonb NOT NULL
      )`
      await sql`CREATE INDEX IF NOT EXISTS pedidos_criado_em_idx ON pedidos (criado_em)`
    })().catch((erro) => {
      pronta = null
      throw erro
    })
  }
  return pronta
}
