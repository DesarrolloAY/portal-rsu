import { forwardRef } from 'react'
import { motion } from '../../vendor/motion'
import Contador from '../ui/Contador'
import NumeroAnimado from '../ui/NumeroAnimado'
import { soles } from '../../lib/format'
import { EASE_SALIDA, RESORTE_LAYOUT } from '../../lib/motion'
import { topeDe } from '../../store/ExperienciasContext'

/** Renglón de la comanda. Vive dentro de <AnimatePresence mode="popLayout">, que necesita el ref. */
const LineaCarrito = forwardRef(function LineaCarrito({ linea, alCambiar }, ref) {
  const { item, cantidad, precio_unitario_historico } = linea
  return (
    <motion.li
      ref={ref}
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.16, ease: EASE_SALIDA } }}
      transition={{ layout: RESORTE_LAYOUT, duration: 0.26, ease: EASE_SALIDA }}
      className="flex items-center justify-between gap-3 border-b border-dashed border-linea-fuerte py-3 last:border-b-0"
    >
      <div className="min-w-0">
        <p className="leading-snug">{item.titulo}</p>
        <p className="mt-0.5 text-sm text-tinta-3 tabular-nums">
          {soles(precio_unitario_historico)} por {item.unidad_medida}
          <span className="mx-1.5" aria-hidden>
            /
          </span>
          <span className="sr-only">Subtotal </span>
          <NumeroAnimado valor={cantidad * precio_unitario_historico} formato={soles} className="text-carbon" />
        </p>
      </div>
      <Contador
        valor={cantidad}
        max={topeDe(item)}
        etiqueta={item.titulo}
        alRestar={() => alCambiar(item.id, -1)}
        alSumar={() => alCambiar(item.id, 1)}
      />
    </motion.li>
  )
})

export default LineaCarrito
