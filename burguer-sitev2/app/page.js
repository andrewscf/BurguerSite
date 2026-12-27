import '../components/DisplayMenu.css'
import { Fragment } from 'react';
import Main from '../components/Main';
import { lerCardapio } from '../lib/cardapio';

// A página é montada no servidor com o cardápio já dentro do HTML e renovada a cada 60 segundos.
// Assim o cliente vê o cardápio de imediato e o Google consegue ler os itens.
export const revalidate = 60

export default async function Home() {
  let dados = null
  try {
    dados = await lerCardapio()
  } catch (erro) {
    // Se o banco falhar, o navegador tenta buscar em /api/dados como antes.
    console.error('Cardápio indisponível na montagem da página:', erro)
  }

  return (
    <Fragment>
      <div className="flex justify-center" id='overlay'></div>
      <div className="mx-auto text-center max-w-2xl bg-creme">
        <div id='overlays'></div>
        <Main dados={dados}/>
      </div>
    </Fragment>
  )
}
