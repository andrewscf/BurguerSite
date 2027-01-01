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
import useMontado from '../lib/useMontado'
import useCamadaVoltar from '../lib/camadaVoltar'

const black = Lilita_One({
  subsets: ['latin'],
  weight: ['400']
})

function Footer(){
    const dispatch = useDispatch()
    const [tela, setTela] = useState('')
    const [ultimoPedido, setUltimoPedido] = useState(null)

    // A sacola salva no aparelho só aparece depois da montagem, para não divergir do HTML do servidor.
    const montado = useMontado()
    const numeroSalvo = useSelector(state => state.storeSacola.numeroItens)
    const totalSalvo = useSelector(state => state.storeSacola.sacola.reduce((soma, item) => soma + item.preço, 0))
    const numero = montado ? numeroSalvo : 0
    const total = montado ? totalSalvo : 0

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

    // Botão "voltar" do celular fecha a sacola (ou a tela de envio).
    useCamadaVoltar(tela !== '', fechar)

    function aoAbrirWhatsApp(){
      // Se o registro online falhou, só esvazia a sacola quando o cliente de fato mandou pelo WhatsApp.
      if (!ultimoPedido?.salvo) dispatch(storeSacolaActions.limparSacola())
      fechar()
    }

    if (tela === 'sacola'){
      return(
        <ModalSacola>
          <header className=' bg-white sticky top-0 h-10 z-10'>
            <button type='button' aria-label='Fechar sacola' className='absolute text-tinta' onClick={fechar}><ChevronLeft height={40}/></button>
            <div className='text-tinta text-center text-xl grid place-items-center h-10'><p className={black.className}>Sacola</p></div>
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

    const item = 'flex flex-col items-center justify-center gap-0.5 min-w-[64px] min-h-[44px] text-xs font-semibold text-tinta'

    return <footer className='sticky bottom-0'>
      <nav aria-label='Navegação principal' className='flex justify-evenly items-center py-2 bg-white border-t border-borda'>
        <button type='button' className={item} onClick={() => dispatch(storeControlActions.alterValorMenu(''))}>
          <Home stroke='#17120D'/>
          Início
        </button>
        <button type='button' aria-label={`Abrir sacola, ${numero} ${numero === 1 ? 'item' : 'itens'}`} className={item} onClick={() => setTela('sacola')}>
          <span className='relative'>
            <ShoppingBag stroke='#17120D'/>
            {numero > 0 && <span aria-hidden='true' className='absolute -top-2 -right-3 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-preco text-white text-[11px] font-bold'>{numero}</span>}
          </span>
          {numero > 0 ? formatarPreco(total) : 'Sacola'}
        </button>
        <a href={linkWhatsApp()} target='_blank' rel='noopener noreferrer' className={item}>
          <MessageCircle stroke='#17120D'/>
          WhatsApp
        </a>
      </nav>
  </footer>
}

export default Footer
