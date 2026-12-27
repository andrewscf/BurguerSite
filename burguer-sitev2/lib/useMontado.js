import { useEffect, useState } from 'react'

// Falso na renderização do servidor e na primeira do navegador; vira verdadeiro logo depois.
// Serve para mostrar dados que só existem no aparelho (sacola salva, hora atual) sem divergir do HTML do servidor.
export default function useMontado() {
  const [montado, setMontado] = useState(false)
  useEffect(() => setMontado(true), [])
  return montado
}
