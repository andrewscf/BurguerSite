import { useState } from "react"
import { Plus, Minus } from 'lucide-react';

function BotaoAdicionar(props){
    const [numero, setNumero] = useState(1)

    function alterar(novo){
        if (novo < 1) return
        setNumero(novo)
        props.pegarNumero(novo)
    }

    return(
        <div className='grid place-items-center'>
             <div className='h-12 w-36 bg-white flex items-center justify-between border border-black rounded-xl'>
               <button type='button' aria-label='Diminuir quantidade' className='h-12 w-12 grid place-items-center' onClick={() => alterar(numero - 1)}><Minus/></button>
               <div aria-live='polite'><strong>{numero}</strong></div>
               <button type='button' aria-label='Aumentar quantidade' className='h-12 w-12 grid place-items-center' onClick={() => alterar(numero + 1)}><Plus/></button>
             </div>
           </div>
    )
}

export default BotaoAdicionar
