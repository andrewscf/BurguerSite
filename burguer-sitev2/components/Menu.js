'use client'

import burguerIcon from '../assets/BurguerIcon.jpg'
import bebidasIcon from '../assets/BebidasIcon.jpg'
import friesIcon from '../assets/FriesIcon.jpg'
import hotIcon from '../assets/HotIcon.jpg'
import invHotIcon from '../assets/InvHotIcon.jpg'
import invBebidasIcon from '../assets/InvBebidasIcon.jpg'
import invBurguerIcon from '../assets/InvBurguerIcon.jpg'
import invFriesIcon from '../assets/InvFriesIcon.jpg'
import xIcon from '../assets/XIcon.jpg'
import invXIcon from '../assets/InvXIcon.jpg'
import Image from 'next/image'
import { useDispatch, useSelector } from 'react-redux'
import { storeControlActions } from '../store/storeControl-slice'
import { ChevronLeft } from 'lucide-react'
import { Lilita_One } from 'next/font/google'
import { CarouselDefault } from './CarouselDefault'
import Cabecalho from './Cabecalho'
import useCamadaVoltar from '../lib/camadaVoltar'

const black = Lilita_One({
  subsets: ['latin'],
  weight: ['400']
})

const CATEGORIAS = [
  { id: 'burguer', nome: 'Burguers', icone: burguerIcon, iconeAtivo: invBurguerIcon },
  { id: 'xis', nome: 'Xis', icone: xIcon, iconeAtivo: invXIcon },
  { id: 'dog', nome: 'Hot Dogs', icone: hotIcon, iconeAtivo: invHotIcon },
  { id: 'porcao', nome: 'Porções', icone: friesIcon, iconeAtivo: invFriesIcon },
  { id: 'bebidas', nome: 'Bebidas', icone: bebidasIcon, iconeAtivo: invBebidasIcon },
]

function Menu(props){
    const dispatch = useDispatch()
    const valorMenu = useSelector(state => state.storeControl.valorMenu)

    function escolher(id){
      dispatch(storeControlActions.alterValorMenu(id))
    }

    // Botão "voltar" do celular: de uma categoria, volta para o início.
    useCamadaVoltar(valorMenu !== '', () => escolher(''))

    return <div className=' bg-creme'>
      {(valorMenu === '') && <Cabecalho/>}
      {(valorMenu === '') && <CarouselDefault carregado={props.carregado}/>}

      {(valorMenu === '') ? <h2 className={`${black.className} mt-6 mb-1 ml-5 text-2xl text-left`}>Categorias</h2>: <header className='z-10 bg-white sticky top-0 h-10'>
            <button type='button' aria-label='Voltar ao início' className='absolute text-tinta' onClick={() => escolher('')}><ChevronLeft height={40}/></button>
            <div className='text-tinta text-center grid place-items-center h-10'><p className='text-base font-bold tracking-wide'>Cardápio</p></div>
        </header>}
    <div className='flex overflow-x-scroll pb-10 hide-scroll-bar gap-5'>
      <div className=' flex flex-nowrap '>
        {CATEGORIAS.map((categoria, indice) => {
          const ativa = categoria.id === valorMenu
          return (
            <button
              type='button'
              key={categoria.id}
              aria-pressed={ativa}
              onClick={() => escolher(categoria.id)}
              className={ativa ? 'flex-col m-3 h-22 w-28 bg-amareloP rounded-xl shadow ' : 'flex-col m-3 h-22 w-28 bg-white rounded-xl shadow '}
            >
              <Image className='relative rounded-xl ml-1.5' priority={indice === 0} width={100} src={ativa ? categoria.iconeAtivo : categoria.icone} alt=''/>
              <p className={'whitespace-nowrap text-tinta'}><strong>{categoria.nome}</strong></p>
            </button>
          )
        })}
      </div>
    </div>
  </div>
}

export default Menu
