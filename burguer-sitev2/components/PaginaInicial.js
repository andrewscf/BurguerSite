import { Megaphone, Vegan, ArrowBigUp, Table, Clock5, ArrowLeft } from 'lucide-react'
import whatsappIcon from '../assets/whatsapp.png'
import instagramIcon from '../assets/instagram.png'
import facebookIcon from '../assets/facebook.png'
import Image from 'next/image'
import { useState } from 'react'
import Modal from './Modal'
import { NEGOCIO, BAIRROS, HORARIOS, DIAS_SEMANA } from '../lib/config'
import { statusLoja } from '../lib/horario'
import { formatarPreco, linkWhatsApp } from '../lib/pedido'

function Painel({ titulo, onVoltar, children }){
    return <Modal>
        <button type='button' aria-label='Voltar' className='absolute top-10 left-5 h-10 w-10 rounded-full bg-white grid place-items-center' onClick={onVoltar}><ArrowLeft /></button>
        <div>
            <h2 className=' text-2xl'>{titulo}</h2>
            {children}
        </div>
    </Modal>
}

function Vazio({ children }){
    return <div className='flex h-[60dvh] justify-center place-items-center'>{children}</div>
}

const ATALHOS = [
    { id: 'promocao', texto: 'Promoções do dia', Icone: Megaphone, cor: 'bg-red-500' },
    { id: 'vege', texto: 'Opções vegetarianas', Icone: Vegan, cor: 'bg-green-500' },
    { id: 'taxas', texto: 'Taxas de entrega', Icone: Table, cor: 'bg-cyan-400' },
    { id: 'horas', texto: 'Horários de atendimento', Icone: Clock5, cor: 'bg-blue-400' },
]

function PaginaInicial(){
    const [ pagina, setPagina ] = useState('')
    const voltar = () => setPagina('')
    const status = statusLoja()

    if (pagina === 'promocao'){
        return <Painel titulo='Promoções do dia' onVoltar={voltar}>
            <Vazio>Sem promoções no momento</Vazio>
        </Painel>
    }

    if (pagina === 'vege'){
        return <Painel titulo='Opções vegetarianas' onVoltar={voltar}>
            <Vazio>Em breve</Vazio>
        </Painel>
    }

    if (pagina === 'taxas'){
        return <Painel titulo='Taxas de entrega' onVoltar={voltar}>
            <div className='grid grid-cols-2 gap-5 mt-10 mb-10'>
                {BAIRROS.map(bairro => <div className='contents' key={bairro.nome}>
                    <p>{bairro.nome}</p>
                    <p>{formatarPreco(bairro.taxa)}</p>
                </div>)}
            </div>
        </Painel>
    }

    if (pagina === 'horas'){
        return <Painel titulo='Horários de atendimento' onVoltar={voltar}>
            <div className='grid grid-cols-2 gap-5 mt-10 mb-10'>
                {HORARIOS.map((horario, dia) => <div className='contents' key={dia}>
                    <p>{DIAS_SEMANA[dia]}</p>
                    <p>{horario ? `${horario.abre} - ${horario.fecha}` : 'Fechado'}</p>
                </div>)}
            </div>
        </Painel>
    }

    const redes = [
        { href: linkWhatsApp(), icone: whatsappIcon, nome: 'WhatsApp' },
        NEGOCIO.facebook && { href: NEGOCIO.facebook, icone: facebookIcon, nome: 'Facebook' },
        NEGOCIO.instagram && { href: NEGOCIO.instagram, icone: instagramIcon, nome: 'Instagram' },
    ].filter(Boolean)

    return <div className='h-4/5'>
        <p className={`py-2 text-sm text-white ${status.aberto ? 'bg-green-600' : 'bg-red-600'}`} role='status'>{status.texto}</p>
        <div className='grid grid-rows-2 bg-amareloP'><div className='flex justify-center'><ArrowBigUp/><ArrowBigUp/><ArrowBigUp/></div><p>Acesse o menu</p></div>

        <div className='grid grid-cols-2 h-72 m-3 gap-3'>
            {ATALHOS.map(({ id, texto, Icone, cor }) =>
                <button type='button' key={id} className={`grid grid-rows-2 border border-blue-100 place-items-center ${cor}`} onClick={() => setPagina(id)}>
                    <div className='flex justify-center'><Icone stroke='white' width='35' height='35'/></div>
                    <p className='text-white'>{texto}</p>
                </button>
            )}
        </div>
        <div className='mt-5'>
            <p>Fale com a gente</p>
            <div className='flex justify-evenly m-5'>
                {redes.map(rede =>
                    <a key={rede.nome} href={rede.href} target='_blank' rel='noopener noreferrer' aria-label={rede.nome}>
                        <Image height={50} src={rede.icone} alt={rede.nome}/>
                    </a>
                )}
            </div>
        </div>
    </div>
}

export default PaginaInicial
