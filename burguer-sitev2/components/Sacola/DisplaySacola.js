'use client'
import { ShoppingBag, Bike, AlarmClock } from 'lucide-react'
import { Fragment } from 'react'
import Retirar from './Retirar'
import Agendar from './Agendar'
import Entregar from './Entregar'

const OPCOES = [
    { id: 'retirar', nome: 'Retirar', Icone: ShoppingBag },
    { id: 'entregar', nome: 'Entregar', Icone: Bike },
    { id: 'agendar', nome: 'Agendar', Icone: AlarmClock },
]

function DisplaySacola(props){
    return(
        <Fragment>
            <div className='grid grid-cols-3 place-items-center bg-white pt-10 pb-10' role='radiogroup' aria-label='Como receber o pedido'>
                {OPCOES.map(({ id, nome, Icone }) =>
                    <button
                        key={id}
                        type='button'
                        role='radio'
                        aria-checked={props.receber === id}
                        onClick={() => props.setReceber(id)}
                        className={`grid grid-rows-2 place-items-center p-5 rounded w-28 shadow ${props.receber === id ? 'bg-amareloP' : ''}`}
                    >
                        <Icone/>
                        <p>{nome}</p>
                    </button>
                )}
            </div>
            <hr></hr>

            {props.receber === 'retirar' &&
                <Retirar
                    retirarNome={props.retirarNome}
                    retirarObc={props.retirarObc}
                    retirarMetodo={props.retirarMetodo}
                    retirarTroco={props.retirarTroco}/>}

            {props.receber === 'entregar' &&
                <Entregar
                    entregarNome={props.entregarNome}
                    entregarObc={props.entregarObc}
                    entregarEndereço={props.entregarEndereço}
                    entregarBairro={props.entregarBairro}
                    entregarNumero={props.entregarNumero}
                    entregarMetodo={props.entregarMetodo}
                    entregarTroco={props.entregarTroco}
                    taxaEntrega={props.taxaEntrega}
                    setTaxaEntrega={props.setTaxaEntrega}/>}

            {props.receber === 'agendar' &&
                <Agendar
                    agendarNome={props.agendarNome}
                    agendarObc={props.agendarObc}
                    agendarHora={props.agendarHora}
                    agendarMetodo={props.agendarMetodo}
                    agendarTroco={props.agendarTroco}/>}
        </Fragment>
    )
}

export default DisplaySacola
