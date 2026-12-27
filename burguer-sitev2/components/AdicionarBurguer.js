import { ArrowLeft, Plus, Minus } from 'lucide-react';
import '../components/DisplayMenu.css'
import molho from '../assets/molho.jpg'
import cheddar from '../assets/cheddar.jpg'
import calabresa from '../assets/calabresa.jpg'
import frango from '../assets/frango.jpg'
import hamburguer from '../assets/hamburguer.jpg'
import batata from '../assets/batata.png'
import Image from 'next/image'
import { formatarPreco } from '../lib/pedido'
import BotaoAdicionar from './BotaoAdicionar';
import { useState } from 'react';
import BotaoAdicionais from './BotaoAdicionais';
import { useDispatch } from 'react-redux';
import { storeSacolaActions } from '../store/storeSacola-slice';
import { Lilita_One } from 'next/font/google'
import coraçao from '../assets/coraçao.jpg'
import bacon from '../assets/bacon.jpg'
import aneldecebola from '../assets/aneldecebola.jpg'
import cebola from '../assets/cebola.jpg'

const cherry = Lilita_One({
  subsets: ['latin'],
  weight: ['400']
})




function AdicionarBurguer(props){
  const [addPreço, setAddPreço] = useState(0)
  const listaDeAdicionais = [8,8,8,3,0,5,15,8,4,1.5]
  const listaDeNomes = ['Carne', 'Frango', 'Calabresa', 'Creme cheddar', 'Molho', 'Batatas', 'Coração', 'Bacon', 'Cebola agridoce', 'Anel de cebola']
  const [listaAdicionados, setListaAdicionados] = useState([])
  const [numero, setNumero] = useState(1)
  const dispatch = useDispatch()

  function onClickAddHandler(e){
    const ind = e.currentTarget.id

    if (listaAdicionados.includes(ind)){
      const i = listaAdicionados.indexOf(ind)
      let listvar = [...listaAdicionados]
      listvar.splice(i, 1)
      setListaAdicionados(listvar)
      setAddPreço(addPreço - listaDeAdicionais[ind-1])
    }else{
      setListaAdicionados([...listaAdicionados, ind])
      setAddPreço(addPreço + listaDeAdicionais[ind-1])
    }
  }
  
  function onSubmitHandler(event){
    event.preventDefault()
    // Lê pelo atributo data-ingrediente, sem depender da posição dos campos no formulário.
    const listaDeRemovidos = Array.from(event.target.querySelectorAll('input[data-ingrediente]'))
      .filter((caixa) => caixa.checked)
      .map((caixa) => caixa.dataset.ingrediente)

    dispatch(storeSacolaActions.addSacola({
      id: Math.random(),
      nome: props.dadosAPI2[0].burguer[Number(props.menuId)-1].nome,
      multiplicador: numero,
      extras: listaAdicionados.map(item => listaDeNomes[Number(item) -1]),
      removidos: listaDeRemovidos,
      observaçao: event.target.about.value,
      preço: Number.parseFloat(numero*(Number(props.dadosAPI2[0].burguer[Number(props.menuId)-1].preço) + addPreço))

    }))

    dispatch(storeSacolaActions.addItem(numero))
    props.onClickVoltar()
  }

  function pegarNumero(valor){
    setNumero(valor)
  }
  

    return(

        <form onSubmit={onSubmitHandler}>
          <div className=" text-start">
           <div className='relative h-80 aplicar-css6 grid place-items-center rounded-2xl -m-3 overflow-hidden px-4'>
             <button type='button' aria-label='Voltar ao menu' className='absolute top-10 left-5 h-10 w-10 rounded-full bg-white grid place-items-center' onClick={props.onClickVoltar}><ArrowLeft /></button>
             <div >
               <Image className='w-auto h-auto max-w-full max-h-56 object-contain' sizes='(max-width: 672px) 90vw, 600px' priority alt='' src={props.imagens.Burguer[Number(props.menuId)-1]}/>
             </div>
           </div>
           <div className='aplicar-css4 h-28 mt-3'>
             <div>
               <h2 className=' text-xl mt-2 mb-2'><strong>{props.dadosAPI2[0].burguer[Number(props.menuId)-1].nome}</strong></h2>
               <p className=' text-sm'>{props.dadosAPI2[0].burguer[Number(props.menuId)-1].descri}</p>
             </div>
             <div className='flex justify-end mr-3 mt-2 text-xl'><strong>{formatarPreco(props.dadosAPI2[0].burguer[Number(props.menuId)-1].preço)}</strong></div>
             </div>
           <div className='h-50'>
             <h2 className='mt-4 mb-2'>Adicionais</h2>
             <div className='flex overflow-x-scroll pb-10 hide-scroll-bar'>
               <div className=' flex flex-nowrap gap-2'>
               <div className="flex justify-center w-s bg-white">
                   <div className="aplicar-css5 w-28 h-40  rounded-t-2xl">
                           <div className='flex justify-center rounded-t-2xl'><div>
                             <Image className='h-[4.5rem] w-24 object-contain' sizes='96px' alt='' src={hamburguer}/>
                           </div></div>
          
                           <div className="grid grid-cols-2 rounded-b-2xl shadow">
                               <p className="ml-3 flex items-center text-sm "><strong>R$8,00</strong></p>
                               <div className="grid items-end justify-items-end">
                               <BotaoAdicionais onClickAddHandler={onClickAddHandler} lista= {listaAdicionados} index={'1'}/>
                               </div>
                           </div>
                           <div className='flex justify-center'>Gado</div>
                       </div>
          
                   </div>
                   <div className="flex justify-center w-s bg-white">
                   <div className="aplicar-css5 w-28 h-40  rounded-t-2xl">
                           <div className='flex justify-center rounded-t-2xl'><div>
                             <Image className='h-[4.5rem] w-24 object-contain' sizes='96px' alt='' src={frango}/>
                           </div></div>
          
                           <div className="grid grid-cols-2 rounded-b-2xl shadow">
                               <p className="ml-3 flex items-center text-sm "><strong>R$8,00</strong></p>
                               <div className="grid items-end justify-items-end">
                                   <BotaoAdicionais onClickAddHandler={onClickAddHandler} lista= {listaAdicionados} index={'2'}/>
                               </div>
                           </div>
                           <div className='flex justify-center'>Frango</div>
                       </div>
          
                   </div>
                   <div className="flex justify-center w-s bg-white">
                   <div className="aplicar-css5 w-28 h-40  rounded-t-2xl">
                           <div className='flex justify-center rounded-t-2xl'><div>
                             <Image className='h-[4.5rem] w-24 object-contain' sizes='96px' alt='' src={calabresa}/>
                           </div></div>
          
                           <div className="grid grid-cols-2 rounded-b-2xl shadow">
                               <p className="ml-3 flex items-center text-sm "><strong>R$8,00</strong></p>
                               <div className="grid items-end justify-items-end">
                               <BotaoAdicionais onClickAddHandler={onClickAddHandler} lista= {listaAdicionados} index={'3'}/>
                               </div>
                           </div>
                           <div className='flex justify-center'>Calabresa</div>
                       </div>
          
                   </div>
                   <div className="flex justify-center w-s bg-white">
                   <div className="aplicar-css5 w-28 h-40  rounded-t-2xl">
                           <div className='flex justify-center rounded-t-2xl'><div>
                             <Image className='h-[4.5rem] w-24 object-contain' sizes='96px' alt='' src={cheddar}/>
                           </div></div>
          
                           <div className="grid grid-cols-2 rounded-b-2xl shadow">
                               <p className="ml-3 flex items-center text-sm "><strong>R$3,00</strong></p>
                               <div className="grid items-end justify-items-end">
                               <BotaoAdicionais onClickAddHandler={onClickAddHandler} lista= {listaAdicionados} index={'4'}/>
                               </div>
                           </div>
                           <div className='flex justify-center text-sm'>Creme cheddar</div>
                       </div>
          
                   </div>
                   <div className="flex justify-center w-s bg-white">
                   <div className="aplicar-css5 w-28 h-40  rounded-t-2xl">
                           <div className='flex justify-center rounded-t-2xl'><div>
                             <Image className='h-[4.5rem] w-24 object-contain' sizes='96px' alt='' src={molho}/>
                           </div></div>
          
                           <div className="grid grid-cols-2 rounded-b-2xl shadow">
                               <p className="ml-3 flex items-center text-sm "><strong>R$0,00</strong></p>
                               <div className="grid items-end justify-items-end">
                               <BotaoAdicionais onClickAddHandler={onClickAddHandler} lista= {listaAdicionados} index={'5'}/>
                               </div>
                           </div>
                           <div className='flex justify-center '>Molho</div>
                       </div>
          
                   </div>
                   <div className="flex justify-center w-s bg-white">
                   <div className="aplicar-css5 w-28 h-40  rounded-t-2xl">
                           <div className='flex justify-center rounded-t-2xl'><div>
                             <Image className='h-[4.5rem] w-24 object-contain' sizes='96px' alt='' src={batata}/>
                           </div></div>
          
                           <div className="grid grid-cols-2 rounded-b-2xl shadow">
                               <p className="ml-3 flex items-center text-sm "><strong>R$5,00</strong></p>
                               <div className="grid items-end justify-items-end">
                               <BotaoAdicionais onClickAddHandler={onClickAddHandler} lista= {listaAdicionados} index={'6'}/>
                               </div>
                           </div>
                           <div className='flex justify-center'>Batatas</div>
                       </div>
          
                   </div>
                   <div className="flex justify-center w-s bg-white">
                   <div className="aplicar-css5 w-28 h-40  rounded-t-2xl">
                           <div className='flex justify-center rounded-t-2xl'><div>
                             <Image className='h-[4.5rem] w-24 object-contain' sizes='96px' alt='' src={coraçao}/>
                           </div></div>
          
                           <div className="grid grid-cols-2 rounded-b-2xl shadow">
                               <p className="ml-3 flex items-center text-sm "><strong>R$15,00</strong></p>
                               <div className="grid items-end justify-items-end">
                               <BotaoAdicionais onClickAddHandler={onClickAddHandler} lista= {listaAdicionados} index={'7'}/>
                               </div>
                           </div>
                           <div className='flex justify-center '>Coração</div>
                       </div>
          
                   </div>
                   <div className="flex justify-center w-s bg-white">
                   <div className="aplicar-css5 w-28 h-40  rounded-t-2xl">
                           <div className='flex justify-center rounded-t-2xl'><div>
                             <Image className='h-[4.5rem] w-24 object-contain' sizes='96px' alt='' src={bacon}/>
                           </div></div>
          
                           <div className="grid grid-cols-2 rounded-b-2xl shadow">
                               <p className="ml-3 flex items-center text-sm "><strong>R$8,00</strong></p>
                               <div className="grid items-end justify-items-end">
                               <BotaoAdicionais onClickAddHandler={onClickAddHandler} lista= {listaAdicionados} index={'8'}/>
                               </div>
                           </div>
                           <div className='flex justify-center '>Bacon</div>
                       </div>
          
                   </div>
                   <div className="flex justify-center w-s bg-white">
                   <div className="aplicar-css5 w-28 h-40  rounded-t-2xl">
                           <div className='flex justify-center rounded-t-2xl'><div>
                             <Image className='h-[4.5rem] w-24 object-contain' sizes='96px' alt='' src={cebola}/>
                           </div></div>
          
                           <div className="grid grid-cols-2 rounded-b-2xl shadow">
                               <p className="ml-3 flex items-center text-sm "><strong>R$4,00</strong></p>
                               <div className="grid items-end justify-items-end">
                               <BotaoAdicionais onClickAddHandler={onClickAddHandler} lista= {listaAdicionados} index={'9'}/>
                               </div>
                           </div>
                           <div className='flex justify-center '>Cebola Agridoce</div>
                       </div>
          
                   </div>
                   <div className="flex justify-center w-s bg-white">
                   <div className="aplicar-css5 w-28 h-40  rounded-t-2xl">
                           <div className='flex justify-center rounded-t-2xl'><div>
                             <Image className='h-[4.5rem] w-24 object-contain' sizes='96px' alt='' src={aneldecebola}/>
                           </div></div>
          
                           <div className="grid grid-cols-2 rounded-b-2xl shadow">
                               <p className="ml-3 flex items-center text-sm "><strong>R$1,50</strong></p>
                               <div className="grid items-end justify-items-end">
                               <BotaoAdicionais onClickAddHandler={onClickAddHandler} lista= {listaAdicionados} index={'10'}/>
                               </div>
                           </div>
                           <div className='flex justify-center '>Anel de Cebola</div>
                       </div>
          
                   </div>

          
          
          
          
               </div>
          
             </div>
          
           </div>
           <div>
             <h2 className='mb-4'>Remover ingredientes</h2>
             <div className='grid grid-cols-2 m-2'>
              {props.dadosAPI2[0].burguer[Number(props.menuId)-1].ingred.map((item, index) =>
               <div key={index} className="flex items-center mb-4">
                 <input id={'checkbox' + index} data-ingrediente={item} type="checkbox" value="" className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"/>
                 <label htmlFor={'checkbox' + index} className="ml-2 text-sm font-medium text-gray-900 dark:text-black">Remover {item}</label>
               </div>)}
          
             </div>
           </div>
           <div className='h-30'>
             <h2 className='mt-7'>Observações</h2>
             <div className="m-2">
                   <textarea id="about" name="about" rows="3" className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"></textarea>
                 </div>
             </div>
           <footer className='border h-28 sticky bottom-0 grid grid-cols-2 bg-white'>
             <BotaoAdicionar pegarNumero={pegarNumero}/>
             <div className='grid place-items-center'>
               <button type='submit' className=' bg-amareloP rounded-2xl p-1 text-center shadow text-gray-900'><p className={cherry.className}>Adicionar ao carrinho <br></br> {formatarPreco(numero*(Number(props.dadosAPI2[0].burguer[Number(props.menuId)-1].preço) + addPreço))}</p></button>
               </div>
             </footer>
                </div>
        </form>
     
     )
}

export default AdicionarBurguer