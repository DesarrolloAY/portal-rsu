import { motion } from '../../vendor/motion'
import { RESORTE_TACTIL } from '../../lib/motion'

const TAMANOS = {
  normal: { pista: 'h-8 w-14 p-1', perilla: 'size-6' },
  // Para el panel del emprendedor: objetivo táctil de 48 px de alto.
  grande: { pista: 'h-12 w-[5.5rem] p-1.5', perilla: 'size-9' },
}

export default function Interruptor({ activo, alCambiar, etiqueta, tamano = 'normal' }) {
  const { pista, perilla } = TAMANOS[tamano]
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      onClick={alCambiar}
      className={`flex shrink-0 cursor-pointer items-center rounded-full transition-[background-color,scale] duration-150 ease-(--ease-salida) active:scale-[0.97] ${pista} ${
        activo ? 'justify-end bg-bosque hover:bg-bosque-oscuro' : 'justify-start bg-[#a39a8c] hover:bg-tinta-3'
      }`}
    >
      <motion.span
        layout
        transition={RESORTE_TACTIL}
        className={`block rounded-full bg-white shadow-perilla ${perilla}`}
      />
    </button>
  )
}
