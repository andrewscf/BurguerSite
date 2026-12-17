import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";

const INTERVALO_MS = 5000

// Carrossel leve: rolagem horizontal nativa com "snap" (o dedo desliza naturalmente),
// troca automática e bolinhas de navegação. Não depende de biblioteca externa.
export function CarouselDefault(props) {
    const dadosAPI2 = useSelector(state => state.storeB.items)
    const banners = dadosAPI2[0]?.imagens ?? []
    const total = banners.length

    const trilho = useRef(null)
    const atualRef = useRef(0)
    const pausado = useRef(false)
    const [atual, setAtual] = useState(0)

    const irPara = useCallback((indice) => {
        const el = trilho.current
        if (el) el.scrollTo({ left: indice * el.clientWidth, behavior: 'smooth' })
    }, [])

    function aoRolar() {
        const el = trilho.current
        if (!el || !el.clientWidth) return
        const indice = Math.round(el.scrollLeft / el.clientWidth)
        atualRef.current = indice
        setAtual(indice)
    }

    function pausar() { pausado.current = true }
    function retomar() { setTimeout(() => { pausado.current = false }, 4000) }

    useEffect(() => {
        if (total < 2) return
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const id = setInterval(() => {
            if (pausado.current || document.hidden) return
            irPara((atualRef.current + 1) % total)
        }, INTERVALO_MS)
        return () => clearInterval(id)
    }, [total, irPara])

    if (!props.carregado || total === 0) {
        return null
    }

    return (
      <div className="px-5 pt-4">
        <div
          className="relative"
          role="region"
          aria-roledescription="carrossel"
          aria-label="Promoções"
          onMouseEnter={pausar}
          onMouseLeave={retomar}
          onTouchStart={pausar}
          onTouchEnd={retomar}
        >
          <div ref={trilho} onScroll={aoRolar} className="flex overflow-x-auto snap-x snap-mandatory rounded-2xl aspect-[16/9] w-full hide-scroll-bar">
            {banners.map((item, indice) =>
              <img
                key={indice}
                src={item.link}
                alt={`Promoção ${indice + 1} de ${total}`}
                loading={indice === 0 ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
                className="min-w-full self-stretch snap-center object-cover"
              />
            )}
          </div>
          {total > 1 && <div className="absolute bottom-1 inset-x-0 flex justify-center">
            {banners.map((_, indice) =>
              <button
                type="button"
                key={indice}
                aria-label={`Ir para a promoção ${indice + 1}`}
                aria-current={indice === atual}
                onClick={() => irPara(indice)}
                className="p-2"
              >
                <span className={`block h-2 rounded-full shadow transition-all ${indice === atual ? 'w-5 bg-white' : 'w-2 bg-white/70'}`}></span>
              </button>
            )}
          </div>}
        </div>
      </div>
    );
}
