import { forwardRef } from 'react'
import { motion } from '../../vendor/motion'
import { tactil } from '../../lib/motion'

// Sin sombras de color: profundidad solo con superficie y filete.
const VARIANTES = {
  primario: 'bg-acento text-white hover:bg-acento-oscuro',
  whatsapp: 'bg-bosque text-white hover:bg-bosque-oscuro',
  secundario: 'bg-transparent text-carbon border-2 border-carbon hover:bg-carbon hover:text-hueso',
  peligro: 'bg-rojo text-white hover:bg-rojo-oscuro',
  suave: 'bg-crema text-carbon hover:bg-[#ecd0c1]',
  fantasma: 'text-carbon hover:bg-crema',
}

const TAMANOS = {
  sm: 'h-11 px-5 text-sm gap-2',
  md: 'h-12 px-6 text-[0.9375rem] gap-2',
  lg: 'h-14 px-7 text-[0.9375rem] gap-2.5',
  xl: 'h-16 px-5 text-xl gap-2.5',
}

const Boton = forwardRef(function Boton(
  { as = 'button', variante = 'primario', tamano = 'md', className = '', children, ...props },
  ref,
) {
  const Componente = as === 'a' ? motion.a : motion.button
  return (
    <Componente
      ref={ref}
      type={as === 'a' ? undefined : 'button'}
      {...tactil}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-semibold uppercase tracking-[0.02em] transition-colors duration-150 select-none disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTES[variante]} ${TAMANOS[tamano]} ${className}`}
      {...props}
    >
      {children}
    </Componente>
  )
})

export default Boton
