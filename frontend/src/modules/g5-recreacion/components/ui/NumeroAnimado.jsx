import { useEffect } from 'react'
import { motion, useReducedMotion, useSpring, useTransform } from '../../vendor/motion'

/** Número que rueda hasta su nuevo valor. `tabular-nums` evita que el ancho salte. */
export default function NumeroAnimado({ valor, formato = (v) => v.toFixed(0), className = '' }) {
  const reducir = useReducedMotion()
  const resorte = useSpring(valor, { stiffness: 170, damping: 26, mass: 0.8 })
  const texto = useTransform(resorte, (v) => formato(Math.max(0, v)))

  useEffect(() => {
    if (reducir) resorte.jump(valor)
    else resorte.set(valor)
  }, [valor, reducir, resorte])

  return (
    <span className={`tabular-nums ${className}`}>
      <motion.span aria-hidden="true">{texto}</motion.span>
      <span className="sr-only">{formato(valor)}</span>
    </span>
  )
}
