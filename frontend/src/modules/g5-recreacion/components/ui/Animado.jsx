import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from '../../vendor/motion'
import { EASE_SALIDA } from '../../lib/motion'

/**
 * Titular que entra palabra por palabra, cada una subiendo desde su propia máscara.
 * El texto completo queda en aria-label para los lectores de pantalla.
 */
export function TextoGigante({ texto, as = 'h1', className = '', retraso = 0, style, ...props }) {
  const Etiqueta = as
  const palabras = texto.split(' ')
  return (
    <Etiqueta className={className} style={style} aria-label={texto} {...props}>
      {palabras.map((palabra, i) => (
        <span key={`${palabra}-${i}`} aria-hidden className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-top">
          <motion.span
            className="inline-block"
            initial={{ y: '105%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.85, delay: retraso + i * 0.07, ease: EASE_SALIDA }}
          >
            {palabra}
          </motion.span>
          {i < palabras.length - 1 && ' '}
        </span>
      ))}
    </Etiqueta>
  )
}

/** Aparición suave y única al entrar en pantalla. */
export function Aparecer({ children, className = '', retraso = 0, as = 'div' }) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, delay: retraso, ease: EASE_SALIDA }}
    >
      {children}
    </Comp>
  )
}

/**
 * Progreso de scroll (0 → 1) de un elemento, ya convertido a los valores pedidos.
 * Con "reducir movimiento" activo devuelve siempre el valor inicial.
 */
export function useScrollEntre(ref, entrada, salida, offset = ['start end', 'end start']) {
  const reducir = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset })
  return useTransform(scrollYProgress, entrada, reducir ? salida.map(() => salida[0]) : salida)
}

/** Barra fina que se llena a medida que bajas por la página. */
export function BarraProgreso({ className = '' }) {
  const { scrollYProgress } = useScroll()
  const escala = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 })
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: escala }}
      className={`pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left bg-acento ${className}`}
    />
  )
}

/**
 * Cinta de palabras gigantes que se desliza de lado mientras haces scroll: una fila hacia la
 * izquierda y otra hacia la derecha. Es decorativa; el contenido real está en la página.
 */
export function CintaScroll({ filas, className = '' }) {
  const ref = useRef(null)
  const izquierda = useScrollEntre(ref, [0, 1], ['0%', '-22%'])
  const derecha = useScrollEntre(ref, [0, 1], ['-22%', '0%'])
  return (
    <div ref={ref} aria-hidden className={`relative overflow-hidden py-6 select-none sm:py-10 ${className}`}>
      {filas.map((fila, i) => (
        <motion.p
          key={fila.texto}
          style={{ x: i % 2 === 0 ? izquierda : derecha }}
          className={`flex w-max items-center gap-[0.35em] font-serif text-[clamp(3rem,9vw,7.5rem)] leading-[1.02] whitespace-nowrap ${fila.clase}`}
        >
          {Array.from({ length: 4 }, (_, j) => (
            <span key={j} className="flex items-center gap-[0.35em]">
              {fila.texto}
              <Andenes className="h-[0.42em] w-auto" />
            </span>
          ))}
        </motion.p>
      ))}
    </div>
  )
}

/** Tres escalones de andén, usados como separador en la cinta. */
function Andenes({ className = '' }) {
  return (
    <svg viewBox="0 0 30 20" className={className} fill="currentColor">
      <path d="M0 20V14h8V8h8V2h14v18z" />
    </svg>
  )
}
