'use client'

import './DisplayMenu.css'
import Image from 'next/image'
import DisplayBebidas from './DisplayBebidas'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import AdicionarBurguer from './AdicionarBurguer'
import AdicionarDog from './AdicionarDog'
import AdicionarPorcao from './AdicionarPorcao'
import Modal from './Modal'
import { Cherry_Bomb_One } from 'next/font/google'
import PaginaInicial from './PaginaInicial'
import { TimerResetIcon } from 'lucide-react'
import { formatarPreco } from '../lib/pedido'

const cherry = Cherry_Bomb_One({
  subsets: ['latin'],
  weight: ['400']
})

// Cada categoria do cardápio: de onde vêm os dados, as imagens e a tela de personalização.
const CATEGORIAS = {
  burguer: { titulo: 'Burguers', dados: 'burguer', imagens: 'Burguer', minutos: 20, Adicionar: AdicionarBurguer },
  dog: { titulo: 'Hot Dogs', dados: 'dogs', imagens: 'Dogs', minutos: 10, Adicionar: AdicionarDog },
  porcao: { titulo: 'Porções', dados: 'porcao', imagens: 'Porcao', minutos: 20, Adicionar: AdicionarPorcao },
}

function DisplayMenu(){
    const [itemAberto, setItemAberto] = useState(null)

    const valorMenu = useSelector(state => state.storeControl.valorMenu)
    const dadosAPI2 = useSelector(state => state.storeB.items)
    const imagens = useSelector(state => state.storeB.imagens)

    if (valorMenu === 'bebidas') {
        const bebidas = dadosAPI2[0].bebidas.map((item) => ({ ...item }))
        return <DisplayBebidas dadosAPI={bebidas}/>
    }

    const categoria = CATEGORIAS[valorMenu]
    if (!categoria) {
        return <PaginaInicial/>
    }

    const { Adicionar } = categoria

    // O item aberto só vale para a categoria em que foi aberto.
    if (itemAberto && itemAberto.categoria === valorMenu) {
        return (
          <Modal>
              <Adicionar onClickVoltar={() => setItemAberto(null)} menuId={itemAberto.id} dadosAPI2={dadosAPI2} imagens={imagens}/>
          </Modal>
        )
    }

    function abrir(id){
        setItemAberto({ categoria: valorMenu, id: Number(id) })
    }

    return (
      <div className='m-2 flex flex-col gap-3'>
        <h2 className='ml-3 text-2xl text-left font-serif'><strong>{categoria.titulo}</strong></h2>
        <ul>
          {dadosAPI2[0][categoria.dados].map(item => (
            <li key={item.id}>
              <div
                role='button'
                tabIndex={0}
                aria-label={`Personalizar e adicionar ${item.nome}`}
                onClick={() => abrir(item.id)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(item.id) } }}
                className='m-2 flex min-h-[10rem] overflow-hidden border-solid border rounded-3xl drop-shadow-md bg-white cursor-pointer'
              >
                <div className='relative w-[44%] shrink-0'>
                  {imagens[categoria.imagens][Number(item.id)-1] &&
                    <Image className='object-contain p-2 pb-10' fill sizes='(max-width: 672px) 44vw, 290px' src={imagens[categoria.imagens][Number(item.id)-1]} alt={item.nome}/>}
                  <div className='absolute bottom-3 left-4 font-bold text-red-600 text-xl drop-shadow'><p className={cherry.className}>{formatarPreco(item.preço)}</p></div>
                </div>
                <div className='flex flex-1 min-w-0 flex-col justify-between gap-2 text-end p-3'>
                  <h3 className='font-bold drop-shadow break-words'>{item.nome}</h3>
                  <p className='text-xs break-words'>{item.descri}</p>
                  <div className='flex items-center justify-end gap-1 text-green-500 text-sm'><TimerResetIcon className='w-5 h-5'/> <p>{categoria.minutos} min</p></div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    )
}

export default DisplayMenu
