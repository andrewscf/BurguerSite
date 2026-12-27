'use client'
import '../components/DisplayMenu.css'
import { Provider } from 'react-redux';
import store from '../store/index'
import { storeBActions } from '../store/storeB-slice'
import { Fragment } from 'react';

import LoadingPage from './LoadingPage';


function Main(props){
    // Coloca o cardápio vindo do servidor na loja antes da primeira renderização,
    // para o HTML do servidor e o do navegador saírem iguais.
    if (props.dados) {
        store.dispatch(storeBActions.loadStore(props.dados))
    }

    return<Fragment>
        <Provider store={store}>

        <LoadingPage temDados={Boolean(props.dados)}/>
        </Provider>
    </Fragment>

}

export default Main
