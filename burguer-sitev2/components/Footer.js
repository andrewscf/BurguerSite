import { ShoppingBag, Home, MessageCircle, ChevronLeft } from 'lucide-react';
import Image from 'next/image'
import './DisplayMenu.css'
import { useState } from 'react';
import ModalSacola from './ModalSacola';
import Sacola from './Sacola/Sacola';
import { Provider, useDispatch, useSelector } from 'react-redux';
import store from '../store';
import { Lilita_One } from 'next/font/google'
import Modal from './Modal';
import whatsappIcon from '../assets/whatsapp.png'
import { storeSacolaActions } from '../store/storeSacola-slice'
import { storeControlActions } from '../store/storeControl-slice'
import { formatarPreco, linkWhatsApp, montarMensagemWhatsApp } from '../lib/pedido'

const black = Lilita_One({
  subsets: ['latin'],
  weight: ['400']
})

function Footer(){
    const dispatch = useDispatch()
    const [tela, setTela] = useState('')
    const [ultimoPedido, setUltimoPedido] = useState(null)

    const numero = useSelector(state => state.storeSacola.numeroItens)
    const total = useSelector(state => state.storeSacola.sacola.reduce((soma, item) => soma + item.preço, 0))

    // Chamado pela sacola depois de tentar registrar o pedido.
    function onPedidoEnviado(pedido, salvo){
      setUltimoPedido({ pedido, salvo })
      setTela('envio')
      // Pedido já registrado na loja: a sacola pode ser esvaziada.
      if (salvo) dispatch(storeSacolaActions.limparSacola())
    }

    function fechar(){
      setTela('')
    }

    function aoAbrirWhatsApp(){
      // Se o registro online falhou, só esvazia a sacola quando o cliente de fato mandou pelo WhatsApp.
      if (!ultimoPedido?.salvo) dispatch(storeSacolaActions.limparSacola())
      fechar()
    }

    if (tela === 'sacola'){
      return(
        <ModalSacola>
          <header className=' bg-white sticky top-0 h-10 z-10'>
            <button type='button' aria-label='Fechar sacola' className='absolute text-amareloP' onClick={fechar}><ChevronLeft height={40}/></button>
            <div className='text-amareloP text-center text-xl grid place-items-center h-10'><p className={black.className}>Sacola</p></div>
          </header>
          <Provider store={store}><Sacola onPedidoEnviado={onPedidoEnviado}/></Provider>
        </ModalSacola>
      )
    }

    if (tela === 'envio' && ultimoPedido){
      const link = linkWhatsApp(montarMensagemWhatsApp(ultimoPedido.pedido))
      return(
        <Modal>
          <div>
            <p className=' text-2xl m-5'>{ultimoPedido.salvo ? 'Pedido registrado!' : 'Falta só um passo'}</p>
            <p>
              {ultimoPedido.salvo
                ? 'Envie o resumo pelo WhatsApp para a loja confirmar seu pedido.'
                : 'Não conseguimos registrar o pedido online agora. Envie o resumo pelo WhatsApp para fazer o pedido.'}
            </p>
            <div className='grid place-items-center'>
              <a className='bg-green-500 w-56 p-4 mt-7 mb-3 rounded-xl grid grid-cols-3 shadow' href={link} target='_blank' rel='noopener noreferrer' onClick={aoAbrirWhatsApp}>
                <Image height={35} src={whatsappIcon} alt=''/>
                <p className=' text-sm grid col-span-2 place-items-center'><strong>Enviar pelo WhatsApp</strong></p>
              </a>
              <button type='button' className='text-sm text-gray-500 underline p-2' onClick={fechar}>Fechar</button>
            </div>
          </div>
        </Modal>
      )
    }

    return <footer className='sticky bottom-0'>
      <div className='flex justify-evenly items-center p-4 bg-white'>
        <button type='button' aria-label='Voltar ao início' onClick={() => dispatch(storeControlActions.alterValorMenu(''))}><Home stroke='#3B3F43'/></button>
        <button type='button' aria-label={`Abrir sacola, ${numero} ${numero === 1 ? 'item' : 'itens'}`} className='relative flex items-center gap-2' onClick={() => setTela('sacola')}>
          <span className='relative'>
            <ShoppingBag stroke='rgb(220 38 38)'/>
            <span className='absolute text-xs bottom-5 left-5 font-bold text-red-600 rounded-full  p-0.5'>
              {numero}
            </span>
          </span>
          {numero > 0 && <span className='text-sm font-bold text-red-600'>{formatarPreco(total)}</span>}
        </button>
        <a href={linkWhatsApp()} target='_blank' rel='noopener noreferrer' aria-label='Falar com a loja pelo WhatsApp'><MessageCircle stroke='#3B3F43'/></a>
      </div>
  </footer>
}

export default Footer
