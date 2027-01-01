import { Tag, Leaf, Bike, Clock5, ArrowLeft, MessageCircle } from 'lucide-react'
import instagramIcon from '../assets/instagram.png'
import facebookIcon from '../assets/facebook.png'
import Image from 'next/image'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Lilita_One } from 'next/font/google'
import Modal from './Modal'
import { CATEGORIAS } from './categorias'
import { NEGOCIO, BAIRROS, HORARIOS, DIAS_SEMANA, DESTAQUES, PROMOCOES, VEGETARIANOS } from '../lib/config'
import { formatarPreco, linkWhatsApp } from '../lib/pedido'
import useCamadaVoltar from '../lib/camadaVoltar'

const titulo = Lilita_One({
    subsets: ['latin'],
    weight: ['400']
})

function Painel({ titulo: nome, onVoltar, children }){
    return <Modal>
        <button type='button' aria-label='Voltar' className='absolute top-10 left-5 h-10 w-10 rounded-full bg-white grid place-items-center' onClick={onVoltar}><ArrowLeft /></button>
        <div>
            <h2 className=' text-2xl'>{nome}</h2>
            {children}
        </div>
    </Modal>
}

function Lista({ itens }){
    return <ul className='mt-10 mb-10 grid gap-5 text-left'>
        {itens.map((item, i) => <li key={i}>
            <p><strong>{item.titulo}</strong></p>
            {item.descricao && <p className='text-sm text-gray-600'>{item.descricao}</p>}
        </li>)}
    </ul>
}

const ATALHOS = [
    { id: 'promocao', texto: 'Promoções do dia', Icone: Tag, visivel: PROMOCOES.length > 0 },
    { id: 'vege', texto: 'Opções vegetarianas', Icone: Leaf, visivel: VEGETARIANOS.length > 0 },
    { id: 'taxas', texto: 'Taxas de entrega', Icone: Bike, visivel: true },
    { id: 'horas', texto: 'Horários de atendimento', Icone: Clock5, visivel: true },
].filter((atalho) => atalho.visivel)

function PaginaInicial(){
    const [ pagina, setPagina ] = useState('')
    const [ destaqueAberto, setDestaqueAberto ] = useState(null)
    const dadosAPI2 = useSelector(state => state.storeB.items)
    const imagens = useSelector(state => state.storeB.imagens)
    const voltar = () => setPagina('')

    // Botão "voltar" do celular fecha o painel ou o item aberto.
    useCamadaVoltar(Boolean(pagina), voltar)
    useCamadaVoltar(Boolean(destaqueAberto), () => setDestaqueAberto(null))

    // "Mais pedidos": procura cada destaque do config.js no cardápio vindo do banco.
    const destaques = DESTAQUES.map(({ categoria, id }) => {
        const cat = CATEGORIAS[categoria]
        const item = cat && dadosAPI2[0]?.[cat.dados]?.find((produto) => Number(produto.id) === id)
        if (!item) return null
        return { categoria, id, item, imagem: imagens[cat.imagens][id - 1] }
    }).filter(Boolean)

    if (destaqueAberto){
        const Adicionar = CATEGORIAS[destaqueAberto.categoria].Adicionar
        return <Modal>
            <Adicionar onClickVoltar={() => setDestaqueAberto(null)} menuId={destaqueAberto.id} dadosAPI2={dadosAPI2} imagens={imagens}/>
        </Modal>
    }

    if (pagina === 'promocao'){
        return <Painel titulo='Promoções do dia' onVoltar={voltar}><Lista itens={PROMOCOES}/></Painel>
    }

    if (pagina === 'vege'){
        return <Painel titulo='Opções vegetarianas' onVoltar={voltar}><Lista itens={VEGETARIANOS}/></Painel>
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
        NEGOCIO.facebook && { href: NEGOCIO.facebook, icone: facebookIcon, nome: 'Facebook' },
        NEGOCIO.instagram && { href: NEGOCIO.instagram, icone: instagramIcon, nome: 'Instagram' },
    ].filter(Boolean)

    return <div className='pb-8'>
        {destaques.length > 0 && <section className='pt-6'>
            <h2 className={`${titulo.className} text-2xl text-left mx-5 mb-3`}>Mais pedidos</h2>
            <div className='flex gap-3 px-5 pb-2 overflow-x-auto hide-scroll-bar'>
                {destaques.map(({ categoria, id, item, imagem }) =>
                    <button
                        type='button'
                        key={categoria + id}
                        aria-label={`Personalizar e adicionar ${item.nome}`}
                        onClick={() => setDestaqueAberto({ categoria, id })}
                        className='w-44 shrink-0 flex flex-col gap-2 p-2.5 text-left rounded-2xl bg-white border border-borda'
                    >
                        <div className='relative aspect-[3/2] rounded-xl bg-creme'>
                            {imagem && <Image className='object-contain p-1' fill sizes='168px' src={imagem} alt=''/>}
                        </div>
                        <span className='font-semibold leading-tight'>{item.nome}</span>
                        <span className='text-sm font-semibold text-preco'>{formatarPreco(item.preço)}</span>
                    </button>
                )}
            </div>
        </section>}

        <section className='px-5 pt-6'>
            <h2 className={`${titulo.className} text-2xl text-left mb-3`}>Informações</h2>
            <div className='grid grid-cols-2 gap-3'>
                {ATALHOS.map(({ id, texto, Icone }) =>
                    <button type='button' key={id} className='flex flex-col justify-center gap-2.5 min-h-[96px] p-3.5 text-left text-sm font-semibold rounded-2xl bg-white border border-borda text-tinta' onClick={() => setPagina(id)}>
                        <Icone width={28} height={28} strokeWidth={1.8}/>
                        {texto}
                    </button>
                )}
            </div>
        </section>

        <section className='mx-5 mt-6 p-4 flex flex-col gap-3 text-left rounded-2xl bg-tinta text-creme'>
            <p className={`${titulo.className} text-[22px]`}>Fale com a gente</p>
            <p className='text-sm text-stone-300'>Dúvidas ou pedido especial? Chame no WhatsApp.</p>
            <a href={linkWhatsApp()} target='_blank' rel='noopener noreferrer' className='min-h-12 flex items-center justify-center gap-2 rounded-xl bg-[#25D366] text-[#0B2E13] font-semibold'><MessageCircle width={20} height={20}/> Chamar no WhatsApp</a>
            {redes.length > 0 && <div className='flex gap-4 pt-1'>
                {redes.map(rede =>
                    <a key={rede.nome} href={rede.href} target='_blank' rel='noopener noreferrer' aria-label={rede.nome}>
                        <Image height={36} src={rede.icone} alt={rede.nome}/>
                    </a>
                )}
            </div>}
        </section>
    </div>
}

export default PaginaInicial
