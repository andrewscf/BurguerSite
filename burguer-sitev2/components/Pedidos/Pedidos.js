import { useCallback, useEffect, useState } from "react"
import { formatarPreco } from '../../lib/pedido'

const CHAVE_SENHA = 'painel-pedidos-senha'
const NOME_DO_TIPO = { retirar: 'Retirada', entregar: 'Entrega', agendar: 'Agendado' }

function Pedidos(){
    const [senha, setSenha] = useState('')
    const [autenticado, setAutenticado] = useState(false)
    const [pedidos, setPedidos] = useState([])
    const [erro, setErro] = useState('')
    const [carregando, setCarregando] = useState(false)

    const carregar = useCallback(async (chave) => {
        setCarregando(true)
        try {
            const resposta = await fetch('/api/user', { headers: { 'x-admin-key': chave } })
            if (resposta.status === 401) {
                sessionStorage.removeItem(CHAVE_SENHA)
                setAutenticado(false)
                setErro('Senha incorreta.')
                return
            }
            if (resposta.status === 503) {
                setErro('Painel desativado. Defina a variável ADMIN_PASSWORD na Vercel.')
                return
            }
            if (!resposta.ok) throw new Error('falha')
            const dados = await resposta.json()
            // mais recentes primeiro
            setPedidos([...(dados.pedido ?? [])].reverse())
            sessionStorage.setItem(CHAVE_SENHA, chave)
            setAutenticado(true)
            setErro('')
        } catch (falha) {
            setErro('Não foi possível carregar os pedidos. Tente de novo.')
        } finally {
            setCarregando(false)
        }
    }, [])

    // Reabre a sessão sem pedir a senha de novo e atualiza a lista a cada 30 segundos.
    useEffect(() => {
        const salva = sessionStorage.getItem(CHAVE_SENHA)
        if (salva) carregar(salva)
    }, [carregar])

    useEffect(() => {
        if (!autenticado) return
        const intervalo = setInterval(() => carregar(sessionStorage.getItem(CHAVE_SENHA)), 30000)
        return () => clearInterval(intervalo)
    }, [autenticado, carregar])

    if (!autenticado) {
        return <form className='max-w-sm mx-auto p-6 grid gap-4' onSubmit={(e) => { e.preventDefault(); carregar(senha) }}>
            <h1 className='text-2xl'>Pedidos</h1>
            <label htmlFor='senha' className='text-sm'>Senha do painel</label>
            <input id='senha' type='password' autoComplete='current-password' className='border rounded p-2' value={senha} onChange={(e) => setSenha(e.target.value)} required/>
            {erro && <p role='alert' className='text-preco text-sm'>{erro}</p>}
            <button type='submit' disabled={carregando} className='bg-amber-400 rounded p-2 disabled:opacity-50'>{carregando ? 'Entrando...' : 'Entrar'}</button>
        </form>
    }

    return <div className='max-w-2xl mx-auto p-4'>
        <div className='flex justify-between items-center mb-4'>
            <h1 className='text-2xl'>Pedidos ({pedidos.length})</h1>
            <button type='button' className='text-sm underline' onClick={() => carregar(sessionStorage.getItem(CHAVE_SENHA))}>Atualizar</button>
        </div>
        {erro && <p role='alert' className='text-preco text-sm mb-3'>{erro}</p>}
        {pedidos.length === 0 && <p className='text-gray-500'>Nenhum pedido ainda.</p>}
        {pedidos.map((item, indice) =>
            <article key={item.id ?? indice} className='border rounded-lg p-4 mb-4 bg-white'>
                <header className='flex justify-between'>
                    <strong>{NOME_DO_TIPO[item.tipo] ?? item.tipo}: {item.modo?.nome}</strong>
                    <span>{formatarPreco(item.total)}</span>
                </header>
                {item.criadoEm && <p className='text-xs text-gray-500'>{new Date(item.criadoEm).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</p>}
                {item.tipo === 'agendar' && <p>Horário: {item.modo?.hora}</p>}
                {item.tipo === 'entregar' && <div>
                    <p>{item.modo?.endereço}, {item.modo?.numero} - {item.modo?.bairro}</p>
                    {item.taxaEntrega > 0 && <p>Taxa de entrega: {formatarPreco(item.taxaEntrega)}</p>}
                </div>}
                {item.modo?.metodo && <p>Pagamento: {item.modo.metodo}{item.modo?.troco ? ` (troco para R$ ${item.modo.troco})` : ''}</p>}
                {item.modo?.observaçao && <p>Obs.: {item.modo.observaçao}</p>}
                <ul className='mt-2 border-t pt-2'>
                    {item.pedido?.map((item2, i) =>
                        <li key={i} className='mb-2'>
                            <p><strong>{item2.multiplicador}x {item2.nome}</strong> - {formatarPreco(item2.preço)}</p>
                            {item2.extras?.map((extra, j) => <p key={'e' + j} className='text-sm text-gray-600'>+ {extra}</p>)}
                            {item2.removidos?.map((rem, j) => <p key={'r' + j} className='text-sm text-gray-600'>Sem {rem}</p>)}
                            {item2.observaçao && <p className='text-sm text-gray-600'>Obs.: {item2.observaçao}</p>}
                        </li>
                    )}
                </ul>
            </article>
        )}
    </div>
}

export default Pedidos
