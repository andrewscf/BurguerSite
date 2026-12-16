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
import guarana600 from '../assets/guarana600.png'
import pepsi1l from '../assets/pepsi1l.png'
import coca2l from '../assets/coca2l.png'
import guarana2l from '../assets/guarana2l.png'
import fantalaranja2l from '../assets/fantalaranja2l.png'
import sprite2l from '../assets/sprite2l.png'
import original from '../assets/original.png'
import brahma from '../assets/brahma.png'
import budweiser from '../assets/budweiser.png'
import skol from '../assets/skol.png'
import pepsi2l from '../assets/pepsi2lC.png'
import { useDispatch } from 'react-redux';
import { storeSacolaActions } from '../store/storeSacola-slice';
import { Cherry_Bomb_One } from 'next/font/google'


const cherry = Cherry_Bomb_One({
  subsets: ['latin'],
  weight: ['400']
})




function DisplayBebidas(props){
    const dispatch = useDispatch()
    const [adicionado, setAdicionado] = useState(null)

    const imagensBebidas = [cocalata, cocazerolata, guaranalata, pepsilata, fantalaranjalata, guaranazerolata, coca600, fantalaranja600, fantauva600, guarana600, pepsi1l, coca2l, guarana2l, pepsi2l, fantalaranja2l, sprite2l, original, brahma, budweiser, skol]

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
            <div className='bg-amber-50 m-2'>
                <h2 className='ml-3 mb-5 text-2xl text-left font-serif'><strong>Bebidas</strong></h2>
                <div className="grid grid-cols-2 gap-3">
                    {bebidas.map((item, index) =>
                        <div key={index} className="flex justify-center w-s bg-amber-50">
                            <div className="aplicar-css3 w-48 h-48 bg-white border  rounded-2xl shadow">
                                <div className='flex justify-center'><div>
                                    <Image height={120} src={item.imagem} alt={item.nome}/>
                                </div></div>
                                <div>{item.nome}</div>
                                <div className="grid grid-cols-2">
                                    <div className="ml-3 flex items-center text-red-600"><p className={cherry.className}>{formatarPreco(item.preço)}</p></div>
                                    <div className="grid items-end justify-items-end">
                                        <button
                                          type='button'
                                          onClick={() => adicionar(index)}
                                          aria-label={`Adicionar ${item.nome} à sacola`}
                                          className={`grid place-items-center w-10 h-10 rounded-tl-2xl rounded-br-2xl ${adicionado === index ? 'bg-green-500' : 'bg-amareloP'}`}>
                                            {adicionado === index ? <Check stroke='white'/> : <Plus stroke='white'/>}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>)}
                </div>
            </div>
    )
}

export default DisplayBebidas
