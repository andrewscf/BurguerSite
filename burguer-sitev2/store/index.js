import { configureStore } from "@reduxjs/toolkit";

import storeBSlice from './storeB-slice'
import storeControlSlice from './storeControl-slice'
import storeSacolaSlice, { CHAVE_SACOLA } from "./storeSacola-slice";
import storePedidosSlice from './storePedidos-slice'

const store = configureStore({
    reducer: {storeB: storeBSlice.reducer, storeControl: storeControlSlice.reducer, storeSacola: storeSacolaSlice.reducer, storePedidos: storePedidosSlice.reducer}
})

// Guarda a sacola no aparelho a cada mudança, para sobreviver a um refresh.
if (typeof window !== 'undefined') {
    let anterior = store.getState().storeSacola.sacola
    store.subscribe(() => {
        const atual = store.getState().storeSacola.sacola
        if (atual === anterior) return
        anterior = atual
        try {
            window.localStorage.setItem(CHAVE_SACOLA, JSON.stringify({ sacola: atual, salvoEm: Date.now() }))
        } catch (erro) {
            // armazenamento cheio ou bloqueado (aba anônima): o site segue funcionando sem persistir
        }
    })
}

export default store
