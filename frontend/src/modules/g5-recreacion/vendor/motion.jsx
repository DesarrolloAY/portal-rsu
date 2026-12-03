/* eslint-disable react-refresh/only-export-components */
/**
 * Versión mínima de la API de framer-motion que usa el diseño de Experiencias Vivas.
 * El package.json del portal es del Grupo 7, así que el módulo no puede sumar dependencias:
 * esto cubre lo que el diseño necesita (entradas, whileInView, variantes, parallax con
 * useScroll/useTransform/useSpring y valores animados en style) con Web Animations API.
 * Las animaciones de salida (exit) y layout no se implementan: el elemento se va sin transición.
 */
import { createContext, createElement, forwardRef, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

// ---------- Valores animados ----------
class MotionValue {
  constructor(valor) {
    this.valor = valor
    this.oyentes = new Set()
  }
  get() {
    return this.valor
  }
  set(v) {
    if (v === this.valor) return
    this.valor = v
    this.oyentes.forEach((f) => f(v))
  }
  on(f) {
    this.oyentes.add(f)
    return () => this.oyentes.delete(f)
  }
}
const esMV = (v) => v instanceof MotionValue

export const prefiereReducir = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useReducedMotion() {
  const [reducir, setReducir] = useState(prefiereReducir)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const f = () => setReducir(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])
  return reducir
}

const PUNTOS = { start: 0, center: 0.5, end: 1 }
const parsePunto = (t) => (t in PUNTOS ? PUNTOS[t] : parseFloat(t) / (String(t).endsWith('%') ? 100 : 1))

/** Progreso de scroll 0→1 de la página o de un elemento según `offset` (["start end", "end start"]). */
export function useScroll({ target, offset = ['start end', 'end start'] } = {}) {
  const mv = useMemo(() => new MotionValue(0), [])
  const clave = offset.join('|')
  useEffect(() => {
    let cuadro = 0
    const calcular = () => {
      cuadro = 0
      const vh = window.innerHeight
      if (!target?.current) {
        const max = document.documentElement.scrollHeight - vh
        mv.set(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
        return
      }
      const r = target.current.getBoundingClientRect()
      const top = r.top + window.scrollY
      const [a, b] = clave.split('|').map((o) => o.split(' ').map(parsePunto))
      const s0 = top + a[0] * r.height - a[1] * vh
      const s1 = top + b[0] * r.height - b[1] * vh
      const p = s1 === s0 ? 0 : (window.scrollY - s0) / (s1 - s0)
      mv.set(Math.min(1, Math.max(0, p)))
    }
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(calcular)
    }
    calcular()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
    }
  }, [mv, target, clave])
  return { scrollYProgress: mv }
}

const partir = (v) => {
  if (typeof v === 'number') return [v, '']
  const m = String(v).match(/^(-?[\d.]+)(.*)$/)
  return m ? [parseFloat(m[1]), m[2]] : [0, '']
}

function interpolar(x, entrada, salida) {
  if (x <= entrada[0]) return salida[0]
  const ultimo = entrada.length - 1
  if (x >= entrada[ultimo]) return salida[ultimo]
  let i = 0
  while (x > entrada[i + 1]) i++
  const t = (x - entrada[i]) / (entrada[i + 1] - entrada[i])
  const [a, unidad] = partir(salida[i])
  const [b] = partir(salida[i + 1])
  const v = a + (b - a) * t
  return unidad ? `${v}${unidad}` : v
}

export function useTransform(fuente, entradaOFuncion, salida) {
  const calc = (v) =>
    typeof entradaOFuncion === 'function' ? entradaOFuncion(v) : interpolar(v, entradaOFuncion, salida)
  const calcRef = useRef(calc)
  calcRef.current = calc
  const mv = useMemo(() => new MotionValue(calc(fuente.get())), [fuente]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    mv.set(calcRef.current(fuente.get()))
    return fuente.on((v) => mv.set(calcRef.current(v)))
  }, [fuente, mv])
  return mv
}

/** Sigue a otro valor (o a un número) con un resorte simple. */
export function useSpring(fuente, { stiffness = 170, damping = 26, mass = 1 } = {}) {
  const inicial = esMV(fuente) ? fuente.get() : fuente
  const mv = useMemo(() => new MotionValue(inicial), []) // eslint-disable-line react-hooks/exhaustive-deps
  const destino = useRef(inicial)
  const estado = useRef({ v: 0, cuadro: 0 })
  const correr = () => {
    const e = estado.current
    if (e.cuadro) return
    let antes = performance.now()
    const paso = (ahora) => {
      const dt = Math.min(0.064, (ahora - antes) / 1000)
      antes = ahora
      const x = mv.get()
      const fuerza = -stiffness * (x - destino.current) - damping * e.v
      e.v += (fuerza / mass) * dt
      const nuevo = x + e.v * dt
      if (Math.abs(nuevo - destino.current) < 0.0005 && Math.abs(e.v) < 0.0005) {
        mv.set(destino.current)
        e.v = 0
        e.cuadro = 0
        return
      }
      mv.set(nuevo)
      e.cuadro = requestAnimationFrame(paso)
    }
    e.cuadro = requestAnimationFrame(paso)
  }
  const irA = (v) => {
    destino.current = v
    if (prefiereReducir()) return mv.set(v)
    correr()
  }
  useEffect(() => {
    if (esMV(fuente)) return fuente.on(irA)
    irA(fuente)
  }) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => cancelAnimationFrame(estado.current.cuadro), [])
  return mv
}

// ---------- Estilos ----------
const conUnidad = (v, u = 'px') => (typeof v === 'number' ? `${v}${u}` : v)

/** Convierte claves de motion (x, y, scale, rotate...) a CSS. Igual que framer-motion, usa
 *  `transform`: así no pisa las utilidades translate/scale/rotate de Tailwind 4. */
function aCss(o = {}) {
  const css = {}
  const t = []
  for (const [k, v] of Object.entries(o)) {
    if (k === 'transition' || v === undefined) continue
    if (['x', 'y', 'scale', 'scaleX', 'scaleY', 'rotate'].includes(k)) continue
    css[k] = k === 'opacity' || typeof v !== 'number' ? v : `${v}px`
  }
  if ('x' in o || 'y' in o) t.push(`translate(${conUnidad(o.x ?? 0)}, ${conUnidad(o.y ?? 0)})`)
  if ('scale' in o) t.push(`scale(${o.scale})`)
  if ('scaleX' in o || 'scaleY' in o) t.push(`scale(${o.scaleX ?? 1}, ${o.scaleY ?? 1})`)
  if ('rotate' in o) t.push(`rotate(${conUnidad(o.rotate, 'deg')})`)
  if (t.length) css.transform = t.join(' ')
  return css
}

const EASES = { easeOut: 'cubic-bezier(0,0,.58,1)', easeIn: 'cubic-bezier(.42,0,1,1)', easeInOut: 'cubic-bezier(.42,0,.58,1)', linear: 'linear' }
function opcionesDe(t = {}) {
  const easing = Array.isArray(t.ease) ? `cubic-bezier(${t.ease.join(',')})` : EASES[t.ease] ?? 'cubic-bezier(.23,1,.32,1)'
  const resorte = t.type === 'spring'
  return {
    duration: prefiereReducir() ? 0 : (t.duration ?? (resorte ? 0.5 : 0.3)) * 1000,
    delay: prefiereReducir() ? 0 : (t.delay ?? 0) * 1000,
    easing: resorte ? 'cubic-bezier(.34,1.3,.64,1)' : easing,
    fill: 'both',
  }
}

// ---------- Componentes ----------
const ContextoVariante = createContext(null)
const PROPS_MOTION = ['initial', 'animate', 'exit', 'transition', 'variants', 'whileHover', 'whileTap', 'whileInView', 'whileFocus', 'viewport', 'layout', 'layoutId', 'custom', 'onAnimationComplete', 'drag', 'dragConstraints']

function resolver(valor, variants, custom) {
  if (valor == null || valor === false) return null
  if (typeof valor === 'string') {
    const v = variants?.[valor]
    return typeof v === 'function' ? v(custom) : v ?? null
  }
  return valor
}

function crear(etiqueta) {
  const Comp = forwardRef(function Motion(props, refExterno) {
    const { initial, animate, transition, variants, whileHover, whileTap, whileInView, viewport, custom, style, children, ...resto } = props
    PROPS_MOTION.forEach((k) => delete resto[k])
    const padre = useContext(ContextoVariante)
    const ref = useRef(null)
    const [enVista, setEnVista] = useState(false)
    const [encima, setEncima] = useState(false)

    // Etiquetas de variante: propias o heredadas del padre.
    const etiquetaInicial = initial ?? (variants ? padre?.inicial : undefined)
    let objetivo = animate
    if (whileInView) objetivo = enVista ? whileInView : undefined
    if (objetivo === undefined && variants && padre) objetivo = padre.actual
    if (whileHover && encima && typeof whileHover === 'string') objetivo = whileHover
    const hijos = { inicial: typeof etiquetaInicial === 'string' ? etiquetaInicial : padre?.inicial, actual: typeof objetivo === 'string' ? objetivo : padre?.actual }

    const destino = resolver(objetivo, variants, custom)
    const desde = initial === false ? null : resolver(etiquetaInicial, variants, custom)
    const previo = useRef(null)
    const clave = JSON.stringify(destino)

    // Estado inicial antes del primer pintado, para que no haya parpadeo.
    useLayoutEffect(() => {
      const el = ref.current
      if (el && desde && !previo.current) Object.assign(el.style, aCss(desde))
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
      const el = ref.current
      if (!el || !destino) return
      const inicio = previo.current ?? desde
      previo.current = destino
      const fin = aCss(destino)
      if (!inicio || !el.animate) return void Object.assign(el.style, fin)
      const anim = el.animate([aCss(inicio), fin], opcionesDe(destino.transition ?? transition))
      anim.onfinish = () => {
        Object.assign(el.style, fin)
        anim.cancel()
      }
    }, [clave]) // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
      if (!whileInView || !ref.current) return
      const once = viewport?.once !== false
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            setEnVista(true)
            if (once) io.disconnect()
          } else if (!once) setEnVista(false)
        },
        { threshold: typeof viewport?.amount === 'number' ? viewport.amount : 0.1 },
      )
      io.observe(ref.current)
      return () => io.disconnect()
    }, [Boolean(whileInView)]) // eslint-disable-line react-hooks/exhaustive-deps

    // Valores animados dentro de style: se escriben directo en el DOM.
    const estatico = {}
    const animados = {}
    for (const [k, v] of Object.entries(style ?? {})) (esMV(v) ? animados : estatico)[k] = v
    const claveAnimados = Object.keys(animados).join(',')
    useEffect(() => {
      const el = ref.current
      if (!el || !claveAnimados) return
      const pintar = () => {
        const actual = Object.fromEntries(Object.entries(animados).map(([k, mv]) => [k, mv.get()]))
        const t = []
        if ('x' in actual || 'y' in actual) t.push(`translate(${conUnidad(actual.x ?? 0)}, ${conUnidad(actual.y ?? 0)})`)
        if ('scale' in actual) t.push(`scale(${actual.scale})`)
        if ('scaleX' in actual) t.push(`scaleX(${actual.scaleX})`)
        if ('rotate' in actual) t.push(`rotate(${conUnidad(actual.rotate, 'deg')})`)
        if (t.length) el.style.transform = t.join(' ')
        for (const [k, v] of Object.entries(actual)) if (!['x', 'y', 'scale', 'scaleX', 'rotate'].includes(k)) el.style[k] = v
      }
      pintar()
      const bajas = Object.values(animados).map((mv) => mv.on(pintar))
      return () => bajas.forEach((f) => f())
    }) // eslint-disable-line react-hooks/exhaustive-deps

    // Un MotionValue como hijo (p. ej. un número que se anima) se pinta como texto.
    const [texto, setTexto] = useState(() => (esMV(children) ? children.get() : null))
    useEffect(() => (esMV(children) ? children.on(setTexto) : undefined), [children])

    const unirRef = (n) => {
      ref.current = n
      if (typeof refExterno === 'function') refExterno(n)
      else if (refExterno) refExterno.current = n
    }
    const eventos = {}
    if (whileHover) {
      eventos.onPointerEnter = (e) => (setEncima(true), resto.onPointerEnter?.(e))
      eventos.onPointerLeave = (e) => (setEncima(false), resto.onPointerLeave?.(e))
    }
    const clase = whileTap ? `${resto.className ?? ''} g5-tactil` : resto.className

    const nodo = createElement(etiqueta, { ...resto, ...eventos, className: clase, ref: unirRef, style: estatico }, esMV(children) ? texto : children)
    return <ContextoVariante.Provider value={hijos}>{nodo}</ContextoVariante.Provider>
  })
  Comp.displayName = `motion.${etiqueta}`
  return Comp
}

const cache = {}
export const motion = new Proxy(
  {},
  { get: (_, etiqueta) => (typeof etiqueta === 'string' ? (cache[etiqueta] ??= crear(etiqueta)) : undefined) },
)

export function AnimatePresence({ children }) {
  return children ?? null
}

export function MotionConfig({ children }) {
  return children
}
