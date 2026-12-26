import { Plus, Check } from 'lucide-react'
import { useState } from 'react'
import { formatarPreco, paraNumero } from '../lib/pedido'
import Image from 'next/image'
import cocalata from '../assets/cocalata.png'
import cocazerolata from '../assets/cocazerolata.png'
import guaranalata from '../assets/guaranalata.png'
import pepsilata from '../assets/pepsilata.png'
import fantalaranjalata from '../assets/fantalaranjalata.png'
import guaranazerolata from '../assets/guaranazerolata.png'
import coca600 from '../assets/coca600.png'
import fantalaranja600 from '../assets/fantalaranja600.png'
import fantauva600 from '../assets/fantauva600.png'
import aguasg from '../assets/aguasg.png'
import aguacg from '../assets/aguacg.png'
import coca2l from '../assets/coca2l.png'
import guarana2l from '../assets/guarana2l.png'
import pepsi2l from '../assets/pepsi2lC.png'
import fantalaranja2l from '../assets/fantalaranja2l.png'
import sprite2l from '../assets/sprite2l.png'
import original from '../assets/original.png'
import polarlata from '../assets/polarlata.png'
import budweiser from '../assets/polarlata.png'
import spritelata from '../assets/spritelata.png'
import sprite600 from '../assets/sprite600.png'
import delvallelaranjalata from '../assets/delvallelaranjalata.png'
import delvalleuvalata from '../assets/delvalleuvalata.png'
import guarana200 from '../assets/guarana200.png'
import pepsi200 from '../assets/pepsi200.png'
import redbull from '../assets/redbull.png'
import chopp from '../assets/CHopp.png'
import { useDispatch } from 'react-redux';
import { storeSacolaActions } from '../store/storeSacola-slice';
import { Lilita_One } from 'next/font/google'


const cherry = Lilita_One({
  subsets: ['latin'],
  weight: ['400']
})




function DisplayBebidas(props){
    const dispatch = useDispatch()
    const [adicionado, setAdicionado] = useState(null)

    const imagensBebidas = [cocalata, cocazerolata, guaranalata, pepsilata, fantalaranjalata, guaranazerolata, coca600, fantalaranja600, fantauva600, aguasg, aguacg, coca2l, guarana2l, pepsi2l, fantalaranja2l, sprite2l, original, polarlata, budweiser, spritelata, sprite600, delvalleuvalata, delvallelaranjalata, guarana200, pepsi200, redbull, chopp, polarlata]

    // As fotos seguem a ordem das linhas da tabela "bebidas" no banco.
    const bebidas = props.dadosAPI.map((item, indice) => ({ ...item, imagem: imagensBebidas[indice] }))

    function adicionar(index){
        dispatch(storeSacolaActions.addSacola({
          id: Math.random(),
          nome: bebidas[index].nome,
          multiplicador: 1,
          extras: [],
          removidos: [],
          observaçao: '',
          preço: paraNumero(bebidas[index].preço)
        }))
        dispatch(storeSacolaActions.addItem(1))

        setAdicionado(index)
        setTimeout(() => setAdicionado((atual) => (atual === index ? null : atual)), 1200)
    }

    return(
            <div className='bg-creme m-2'>
                <h2 className='ml-3 mb-5 text-2xl text-left font-serif'><strong>Bebidas</strong></h2>
                <div className="grid grid-cols-2 gap-3">
                    {bebidas.map((item, index) =>
                        <div key={index} className="flex justify-center">
                            <div className="w-full max-w-[12rem] flex flex-col bg-white border rounded-2xl shadow overflow-hidden">
                                <div className='relative h-28 mt-2'>
                                    {item.imagem && <Image className='object-contain' fill sizes='192px' src={item.imagem} alt={item.nome}/>}
                                </div>
                                <p className='px-2 mt-1 min-h-[2.5rem] flex items-center justify-center text-sm leading-tight break-words'>{item.nome}</p>
                                <div className="mt-auto flex items-center justify-between">
                                    <div className="ml-3 text-preco"><p className={cherry.className}>{formatarPreco(item.preço)}</p></div>
                                    <button
                                      type='button'
                                      onClick={() => adicionar(index)}
                                      aria-label={`Adicionar ${item.nome} à sacola`}
                                      className={`grid place-items-center w-11 h-11 rounded-tl-2xl ${adicionado === index ? 'bg-green-700' : 'bg-amareloP'}`}>
                                        {adicionado === index ? <Check stroke='white'/> : <Plus stroke='#17120D'/>}
                                    </button>
                                </div>
                            </div>
                        </div>)}
                </div>
            </div>
    )
}

export default DisplayBebidas
