import { createSlice } from "@reduxjs/toolkit";

import classico from '../assets/classico.png'
import duplo from '../assets/duplo.png'
import triplo from '../assets/triplo.png'
import kids from '../assets/kids.png'
import hotsimples from '../assets/hotsimples.png'
import hotduplo from '../assets/hotduplo.png'
import hotcalabresa from '../assets/hotcalabresa.png'
import hotmisto from '../assets/hotmisto.png'
import lamb from '../assets/lamborghini.png'
import frango from '../assets/frango.png'
import calabresa from '../assets/calabresa.png'
import coraçao from '../assets/coracao.png'
import duchefe from '../assets/duchefe.png'
import porcaoP from '../assets/porçaoP.png'
import porcaoM from '../assets/porçaoM.png'
import porcaoG from '../assets/porçaoG.png'
import especialM from '../assets/especialM.png'
import especialG from '../assets/especialG.png'
import shrek from '../assets/shrek.png'
import xsalada from '../assets/xsalada.png'
import xfrango from '../assets/xfrango.png'
import xcalabresa from '../assets/xcalabresa.png'
import xcoracao from '../assets/xcoracao.png'
import xbacon from '../assets/xbacon.png'
import xtudo from '../assets/xtudo.png'
import xcarnedepanela from '../assets/xcarnedepanela.png'
import xfilemignon from '../assets/xfilemignon.png'
import xpicanha from '../assets/xpicanha.png'


const storeBSlice = createSlice({
    name: 'storeB',
    initialState:{
        items: [],
        imagens: {
            Burguer: [classico, duplo, triplo, kids, lamb, frango, calabresa, coraçao, duchefe, shrek],
            Dogs : [hotsimples, hotduplo, hotcalabresa, hotmisto],
            Porcao: [porcaoP, porcaoM, porcaoG, especialM, especialG],
            // Mesma ordem dos ids da tabela X: Salada, Frango, Calabresa, Coração, Bacon, Tudo, Carne de Panela, Filé Mignon, Picanha.
            Xis: [xsalada, xfrango, xcalabresa, xcoracao, xbacon, xtudo, xcarnedepanela, xfilemignon, xpicanha]
            }
    },

    reducers:{
        loadStore(state, action){
            state.items.push(action.payload)
        }
       
    }
})

export const storeBActions = storeBSlice.actions
export default storeBSlice