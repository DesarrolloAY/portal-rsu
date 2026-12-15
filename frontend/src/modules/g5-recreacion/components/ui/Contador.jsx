import { AnimatePresence, motion } from '../../vendor/motion'
import { Minus, Plus, Trash2 } from '../../vendor/iconos'
import { tactil } from '../../lib/motion'

const botonBase =
  'grid size-11 cursor-pointer place-items-center rounded-xl border border-linea-fuerte bg-hoja text-carbon transition-colors duration-150 hover:bg-crema disabled:cursor-not-allowed disabled:opacity-40'

/** Selector − / + . En 1, el botón de restar se convierte en "quitar". */
export default function Contador({ valor, alRestar, alSumar, min, max = Infinity, etiqueta }) {
  // Con `min` definido el contador nunca elimina: solo se detiene en el mínimo.
  const quitara = min === undefined && valor <= 1
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label={`Cantidad de ${etiqueta}`}>
      <motion.button
        type="button"
        {...tactil}
        onClick={alRestar}
        disabled={min !== undefined && valor <= min}
        className={`${botonBase} ${quitara ? 'hover:text-acento-oscuro' : ''}`}
        aria-label={quitara ? `Quitar ${etiqueta}` : `Restar una unidad de ${etiqueta}`}
      >
        {quitara ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
      </motion.button>

      <span className="relative grid h-11 w-9 place-items-center overflow-hidden text-lg font-medium tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={valor}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            {valor}
          </motion.span>
        </AnimatePresence>
      </span>

      <motion.button
        type="button"
        {...tactil}
        onClick={alSumar}
        disabled={valor >= max}
        className={botonBase}
        aria-label={`Sumar una unidad de ${etiqueta}`}
      >
        <Plus className="size-4" />
      </motion.button>
    </div>
  )
}
