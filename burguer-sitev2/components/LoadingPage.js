import Footer from '../components/Footer';
import Menu from '../components/Menu'
import DisplayMenu from '../components/DisplayMenu';
import '../components/DisplayMenu.css'
import { Fragment } from 'react';
import { useState, useEffect } from 'react'
import { storeBActions } from '../store/storeB-slice'
import { useDispatch } from 'react-redux/es/exports'
import Image from 'next/image';
import logo from '../assets/simbolo.jpg'

function LoadingPage(props){
    const [carregado, setCarregado] = useState(Boolean(props.temDados))

    const dispatch = useDispatch()

    useEffect(()=>{
        // Com o cardápio já entregue pelo servidor, não há o que buscar.
        if (props.temDados) return
        const fetchDados = async () => {
           try {
               const response = await fetch('/api/dados')
               if (!response.ok) return
               const data = await response.json()
               dispatch(storeBActions.loadStore(data))
               setCarregado(true)
           } catch (erro) {
               // sem rede: a tela de carregamento continua e o cliente pode recarregar
           }
        }
        fetchDados()
       }, [])
    if (carregado){
    return<Fragment>

        <Menu carregado= {carregado}/>
        
        <DisplayMenu/>
        <Footer/>
    </Fragment>}else{
        return<div className='min-h-[100dvh] bg-white grid place-content-center p-8'>
            <Image className='w-64 max-w-full h-auto' priority sizes='256px' src={logo} alt='Logo'/>
        </div>
    }

}

export default LoadingPage