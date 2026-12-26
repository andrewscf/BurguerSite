import { useDispatch, useSelector } from 'react-redux'
import '../DisplayMenu.css'
import { Trash2 } from 'lucide-react'
import DisplaySacola from './DisplaySacola'
import { Fragment, useRef, useState } from 'react'
import { storeSacolaActions } from '../../store/storeSacola-slice'
import { Lilita_One } from 'next/font/google'
import { formatarPreco } from '../../lib/pedido'

const black = Lilita_One({
  subsets: ['latin'],
  weight: ['400']
})

function Sacola(props){
    const sacola = useSelector(state => state.storeSacola.sacola)
    const dispatch = useDispatch()

    const [ receber, setReceber ] = useState('')
    const [ taxaEntrega, setTaxaEntrega ] = useState(0)
    const [ erro, setErro ] = useState('')
    const [ enviando, setEnviando ] = useState(false)

    const retirarNome = useRef()
    const retirarObc = useRef()
    const retirarMetodo = useRef()
    const retirarTroco = useRef()
    const entregarNome = useRef()
    const entregarObc = useRef()
    const entregarEndereço = useRef()
    const entregarNumero = useRef()
    const entregarBairro = useRef()
    const entregarMetodo = useRef()
    const entregarTroco = useRef()
    const agendarNome = useRef()
    const agendarObc = useRef()
    const agendarHora = useRef()
    const agendarMetodo = useRef()
    const agendarTroco = useRef()

    // A taxa só vale para entrega. Trocar o modo zera a escolha de bairro.
    function escolherModo(modo){
        setReceber(modo)
        setTaxaEntrega(0)
        setErro('')
    }

    const subtotal = sacola.reduce((soma, item) => soma + item.preço, 0)
    const taxa = receber === 'entregar' ? taxaEntrega : 0
    const total = subtotal + taxa

    function montarModo(){
        const valor = (ref) => ref.current?.value?.trim() ?? ''

        if (receber === 'retirar'){
            return { nome: valor(retirarNome), observaçao: valor(retirarObc), metodo: valor(retirarMetodo), troco: valor(retirarTroco) }
        }
        if (receber === 'entregar'){
            return {
                nome: valor(entregarNome),
                observaçao: valor(entregarObc),
                endereço: valor(entregarEndereço),
                bairro: valor(entregarBairro),
                numero: valor(entregarNumero),
                metodo: valor(entregarMetodo),
                troco: valor(entregarTroco)
            }
        }
        return { nome: valor(agendarNome), observaçao: valor(agendarObc), hora: valor(agendarHora), metodo: valor(agendarMetodo), troco: valor(agendarTroco) }
    }

    async function onEnviarHandler(event) {
        event.preventDefault()
        if (enviando) return

        if (sacola.length === 0){
            setErro('Sua sacola está vazia. Adicione um item do menu.')
            return
        }
        if (!receber){
            setErro('Escolha como receber: retirar, entregar ou agendar.')
            return
        }
        const modo = montarModo()
        if (receber === 'entregar' && !modo.bairro){
            setErro('Selecione o bairro para calcular a entrega.')
            return
        }

        const pedido = { tipo: receber, modo, pedido: sacola, subtotal, taxaEntrega: taxa, total }

        setErro('')
        setEnviando(true)
        let salvo = false
        try {
            const resposta = await fetch('/api/post', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(pedido)
            })
            salvo = resposta.ok
        } catch (falha) {
            // sem internet ou servidor fora do ar: o cliente ainda consegue pedir pelo WhatsApp
        }
        setEnviando(false)
        props.onPedidoEnviado(pedido, salvo)
    }

    return (
    <Fragment>
        <main className="text-center bg-creme min-h-[100dvh]"><form onSubmit={onEnviarHandler}>

                <p className='text-start p-5 pl-7 shadow text-stone-800'><strong>Seu pedido</strong></p>
                <section className=" bg-white shadow">
                    {sacola.length === 0 && <p className='p-7 text-gray-500'>Sua sacola está vazia.</p>}
                    {sacola.map(item => <Fragment key={item.id}>

                        <div className="aplicar-css7 text-start p-2">
                            <div className='ml-5'>
                                <p><strong>{`${item.multiplicador}x ${item.nome}`}</strong></p>
                                <ul>{item.extras.map((extra, i) => <li className=' text-gray-500 text-sm' key={i}>{`${extra} extra`}</li>)}</ul>
                                <ul>{item.removidos.map((removido, i) => <li className=' text-gray-500 text-sm' key={i}>{`Sem ${removido}`}</li>)}</ul>
                                <p className='text-gray-500 text-sm'>{item.observaçao}</p>
                                <p>{formatarPreco(item.preço)}</p>
                            </div>
                            <button type='button' aria-label={`Remover ${item.nome} da sacola`} className='grid place-items-center' onClick={() => dispatch(storeSacolaActions.removeSacola(item.id))}>
                                <Trash2 />
                            </button>

                        </div>
                        <hr></hr>
                    </Fragment>)}

                    {receber === 'entregar' && <div className='aplicar-css7 text-start px-7 py-3 text-gray-600'>
                        <p>Entrega</p>
                        <p>{formatarPreco(taxa)}</p>
                    </div>}
                    <div className='aplicar-css7 text-start p-7 border border-dotted border-amareloP'>
                            <p><strong>Total</strong></p>
                            <p><strong>{formatarPreco(total)}</strong></p>
                    </div>
                </section>
                <p className='text-start p-5 pl-7 shadow'><strong>Escolha como receber</strong></p>
                <section className='shadow'>
                    <DisplaySacola
                        retirarNome={retirarNome}
                        retirarObc={retirarObc}
                        retirarMetodo={retirarMetodo}
                        retirarTroco={retirarTroco}
                        entregarNome={entregarNome}
                        entregarObc={entregarObc}
                        entregarEndereço={entregarEndereço}
                        entregarBairro={entregarBairro}
                        entregarNumero={entregarNumero}
                        entregarMetodo={entregarMetodo}
                        entregarTroco={entregarTroco}
                        agendarNome={agendarNome}
                        agendarObc={agendarObc}
                        agendarHora={agendarHora}
                        agendarMetodo={agendarMetodo}
                        agendarTroco={agendarTroco}
                        receber={receber}
                        setReceber={escolherModo}
                        taxaEntrega={taxaEntrega}
                        setTaxaEntrega={setTaxaEntrega}
                        />
                </section>
                <footer className='sticky bottom-0 bg-white p-5 grid place-content-center border-t'>
                    {erro && <p role='alert' className='text-preco text-sm pb-3'>{erro}</p>}
                    <div className={black.className}>
                        <button type='submit' disabled={enviando || sacola.length === 0} className='bg-amareloP text-gray-900 p-3 px-12 rounded shadow-lg disabled:opacity-50'>{enviando ? 'Enviando...' : `Enviar pedido · ${formatarPreco(total)}`}</button>
                    </div>
                </footer>
        </form>

        </main>
    </Fragment>
    )
}

export default Sacola
