import Head from 'next/head'
import Pedidos from '../components/Pedidos/Pedidos'

function PaginaPedidos(){
    return <>
        <Head>
            <title>Pedidos</title>
            <meta name="robots" content="noindex, nofollow" />
        </Head>
        <Pedidos/>
    </>
}

export default PaginaPedidos
