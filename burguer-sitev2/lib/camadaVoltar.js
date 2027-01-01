import { useEffect, useRef } from 'react'

// Faz o botão "voltar" do celular (e do navegador) fechar a tela aberta em vez de sair do site.
// Cada tela que "empilha" (categoria, item, sacola, painéis) registra uma camada; ao abrir, cria uma
// entrada no histórico; ao apertar voltar, a camada do topo é fechada.
// As entradas usam estado nulo e só mudam o "#" do endereço, para o roteador do Next.js não reagir a elas.

const pilha = []
let pendentes = 0 // voltas no histórico agendadas (telas fechadas pelos botões do próprio site)
let ignorar = 0   // quantos popstate vêm de voltas que nós mesmos pedimos
let ouvindo = false

function ouvir() {
  if (ouvindo || typeof window === 'undefined') return
  ouvindo = true
  window.addEventListener('popstate', () => {
    if (ignorar > 0) {
      ignorar = 0
      return
    }
    const topo = pilha.pop()
    if (topo) topo.fechar()
  })
}

function abrirCamada(fechar) {
  ouvir()
  const camada = { fechar }
  if (pendentes > 0) {
    // fechou e reabriu no mesmo instante: reaproveita a entrada do histórico
    pendentes -= 1
  } else {
    window.history.pushState(null, '', window.location.pathname + window.location.search + '#voltar')
  }
  pilha.push(camada)
  return camada
}

function fecharCamada(camada) {
  const i = pilha.indexOf(camada)
  if (i < 0) return // já foi fechada pelo botão voltar
  pilha.splice(i, 1)
  pendentes += 1
  if (pendentes === 1) {
    // junta várias telas fechadas de uma vez numa única volta no histórico
    Promise.resolve().then(() => {
      const n = pendentes
      pendentes = 0
      if (n > 0) {
        ignorar = 1
        setTimeout(() => { ignorar = 0 }, 1000)
        window.history.go(-n)
      }
    })
  }
}

/** ativa = a tela está aberta; aoVoltar = como fechá-la quando o usuário apertar "voltar". */
export default function useCamadaVoltar(ativa, aoVoltar) {
  const ref = useRef(aoVoltar)
  ref.current = aoVoltar
  useEffect(() => {
    if (!ativa) return
    const camada = abrirCamada(() => ref.current())
    return () => fecharCamada(camada)
  }, [ativa])
}
