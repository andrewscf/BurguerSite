import { createSlice } from "@reduxjs/toolkit";

export const CHAVE_SACOLA = 'sacola-v1'
const VALIDADE_MS = 12 * 60 * 60 * 1000 // sacola esquecida por mais de 12h é descartada (preços podem ter mudado)

const vazio = () => ({ sacola: [], numeroItens: 0 })

// Recupera a sacola salva no aparelho. No servidor (sem window) devolve vazio.
function carregarSacola() {
    if (typeof window === 'undefined') return vazio()
    try {
        const salvo = JSON.parse(window.localStorage.getItem(CHAVE_SACOLA))
        if (!salvo || !Array.isArray(salvo.sacola)) return vazio()
        if (Date.now() - (salvo.salvoEm ?? 0) > VALIDADE_MS) return vazio()
        const itens = salvo.sacola.filter((i) => i && typeof i.preço === 'number' && i.nome)
        return {
            sacola: itens,
            numeroItens: itens.reduce((total, i) => total + (i.multiplicador || 1), 0),
        }
    } catch (erro) {
        return vazio()
    }
}

const storeSacolaSlice = createSlice({
    name: 'storeSacola',
    initialState: carregarSacola(),

    reducers:{
        addSacola(state, action){
            state.sacola.push(action.payload)
        },
        removeSacola(state, action){
            const item = state.sacola.find((i) => i.id === action.payload)
            if (!item) return
            state.numeroItens = state.numeroItens - item.multiplicador
            state.sacola = state.sacola.filter((i) => i.id !== action.payload)
        },
        addItem(state, action){
            state.numeroItens = state.numeroItens + action.payload
        },
        limparSacola(state){
            state.sacola = []
            state.numeroItens = 0
        }
    }
})

export const storeSacolaActions = storeSacolaSlice.actions
export default storeSacolaSlice
