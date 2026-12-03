import { useEffect, useRef } from 'react'
import Llama from './Llama'
import MuroInca from './MuroInca'

const ANCHO_LLAMA = 88 // px aprox. (w-[5.5rem])

/**
 * Franja "pegada" al borde inferior de la pantalla con el muro inca y la llama.
 *
 * - position: sticky (bottom 0) como ÚLTIMO hijo del módulo: se queda abajo mientras se recorre
 *   la página y, al llegar al final del módulo, se apoya justo encima del pie de página del núcleo
 *   (no lo tapa).
 * - La llama avanza según cuánto se ha bajado la página: al bajar va a la derecha, al subir se da
 *   la vuelta. Solo mueve las patas MIENTRAS hay scroll; quieta, no distrae.
 * - Con "reducir movimiento" la llama queda parada en su sitio.
 * - Se actualiza con requestAnimationFrame y estilos directos (sin re-render de React).
 */
export default function CaminoLlama() {
  const llamaRef = useRef(null)
  const giroRef = useRef(null)

  useEffect(() => {
    const llama = llamaRef.current
    const giro = giroRef.current
    if (!llama || !giro) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let ultimoY = window.scrollY
    let pendiente = false
    let alto = null

    const ubicar = () => {
      pendiente = false
      const max = document.documentElement.scrollHeight - window.innerHeight
      const avance = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      const recorrido = Math.max(0, llama.parentElement.clientWidth - ANCHO_LLAMA - 32)
      llama.style.transform = `translateX(${16 + avance * recorrido}px)`

      const y = window.scrollY
      if (y !== ultimoY) {
        giro.style.transform = y < ultimoY ? 'scaleX(-1)' : 'scaleX(1)'
        ultimoY = y
        llama.classList.add('g2-caminando')
        clearTimeout(alto)
        alto = setTimeout(() => llama.classList.remove('g2-caminando'), 160)
      }
    }

    const alMover = () => {
      if (!pendiente) {
        pendiente = true
        requestAnimationFrame(ubicar)
      }
    }

    ubicar()
    window.addEventListener('scroll', alMover, { passive: true })
    window.addEventListener('resize', alMover)
    return () => {
      window.removeEventListener('scroll', alMover)
      window.removeEventListener('resize', alMover)
      clearTimeout(alto)
    }
  }, [])

  return (
    <div className="g2-camino pointer-events-none sticky bottom-0 z-20" aria-hidden="true">
      <div ref={llamaRef} className="g2-camino-llama absolute bottom-full left-0 h-24 w-[5.5rem] md:h-28">
        <div ref={giroRef} className="h-full w-full transition-transform duration-300">
          <Llama className="h-full w-full drop-shadow-[0_4px_4px_rgb(0_0_0/0.35)]" />
        </div>
      </div>
      <MuroInca className="h-10 md:h-12" />
    </div>
  )
}
