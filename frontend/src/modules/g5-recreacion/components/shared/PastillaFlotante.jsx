import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from '../../vendor/motion'
import { ArrowDown } from '../../vendor/iconos'
import NumeroAnimado from '../ui/NumeroAnimado'
import { soles } from '../../lib/format'
import { EASE_SALIDA, irA, tactil } from '../../lib/motion'

/** Verdadero mientras la sección `id` está a la vista. */
function useSeccionVisible(id) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const seccion = document.getElementById(id)
    if (!seccion) return
    const observador = new IntersectionObserver(([entrada]) => setVisible(entrada.isIntersecting), {
      rootMargin: '-25% 0px -25% 0px',
    })
    observador.observe(seccion)
    return () => observador.disconnect()
  }, [id])
  return visible
}

/**
 * Barra flotante con el resumen del carrito. Aparece al agregar el primer ítem
 * y se retira sola cuando el formulario de destino ya está en pantalla.
 */
export default function PastillaFlotante({ carrito, ancla, accion = 'Ir a finalizar' }) {
  const enDestino = useSeccionVisible(ancla)
  const mostrar = carrito.unidades > 0 && !enDestino

  return (
    <AnimatePresence>
      {mostrar && (
        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 8, opacity: 0, transition: { duration: 0.16, ease: EASE_SALIDA } }}
          transition={{ duration: 0.3, ease: EASE_SALIDA }}
          className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4"
        >
          <motion.button
            type="button"
            {...tactil}
            onClick={() => irA(ancla)}
            className="pointer-events-auto flex min-h-14 max-w-full cursor-pointer items-center gap-4 rounded-full bg-carbon py-2 pr-2 pl-5 text-left text-white shadow-elevada transition-colors duration-150 hover:bg-[#2c2620]"
          >
            <span className="leading-tight">
              <span className="font-medium tabular-nums">
                {carrito.unidades} {carrito.unidades === 1 ? 'ítem seleccionado' : 'ítems seleccionados'}
              </span>{' '}
              <span className="whitespace-nowrap text-white/70">
                (<NumeroAnimado valor={carrito.monto_total_estimado} formato={soles} />)
              </span>
            </span>
            <span className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-hueso px-4 text-[0.9375rem] font-medium text-carbon">
              {accion}
              <ArrowDown className="size-4" />
            </span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
