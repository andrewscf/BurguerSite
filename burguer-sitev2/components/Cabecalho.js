import { useDispatch } from 'react-redux'
import { MessageCircle } from 'lucide-react'
import { Lilita_One } from 'next/font/google'
import { storeControlActions } from '../store/storeControl-slice'
import { NEGOCIO, BAIRROS } from '../lib/config'
import { statusLoja } from '../lib/horario'
import { formatarPreco, linkWhatsApp } from '../lib/pedido'
import useMontado from '../lib/useMontado'

const titulo = Lilita_One({
  subsets: ['latin'],
  weight: ['400']
})

// Topo da home: marca, situação da loja (aberto/fechado) e a chamada principal.
function Cabecalho(){
    const dispatch = useDispatch()
    // O horário depende do relógio do momento: só é calculado no navegador.
    const montado = useMontado()
    const status = montado ? statusLoja() : null
    const menorTaxa = Math.min(...BAIRROS.map((bairro) => bairro.taxa))

    return <div className='bg-tinta text-creme text-left'>
        <header className='flex items-center justify-between gap-3 px-5 py-3.5'>
            <div>
                <p className={`${titulo.className} text-[26px] leading-none text-amareloP`}>{NEGOCIO.nome}</p>
                <p className='text-xs uppercase tracking-wider'>{NEGOCIO.subtitulo}</p>
            </div>
            <p role='status' className='flex items-center gap-2 whitespace-nowrap text-xs font-semibold border border-stone-600 rounded-2xl px-3 py-1.5 min-h-[30px]'>
                {status && <>
                    <span aria-hidden='true' className={`w-2 h-2 rounded-full ${status.aberto ? 'bg-green-400' : 'bg-red-400'}`}></span>
                    {status.curto}
                </>}
            </p>
        </header>

        <section className='flex flex-col gap-3.5 px-5 pt-2 pb-7'>
            <h1 className={`${titulo.className} text-4xl leading-tight`}>{NEGOCIO.chamada}</h1>
            <p className='text-[15px] leading-snug text-stone-300'>{NEGOCIO.subchamada}</p>
            <div className='flex flex-wrap gap-2 text-[13px] font-semibold'>
                <span className='border border-stone-600 rounded-2xl px-3 py-1.5'>Entrega a partir de {formatarPreco(menorTaxa)}</span>
                <span className='border border-stone-600 rounded-2xl px-3 py-1.5'>Retirada no local</span>
            </div>
            <div className='flex gap-2.5 mt-1.5'>
                <button type='button' className='flex-1 min-h-[52px] rounded-2xl bg-amareloP text-tinta text-[17px] font-semibold' onClick={() => dispatch(storeControlActions.alterValorMenu('burguer'))}>Ver cardápio</button>
                <a href={linkWhatsApp()} target='_blank' rel='noopener noreferrer' aria-label='Pedir pelo WhatsApp' className='w-[52px] h-[52px] grid place-items-center rounded-2xl bg-[#25D366]'><MessageCircle stroke='#0B2E13'/></a>
            </div>
        </section>
    </div>
}

export default Cabecalho
