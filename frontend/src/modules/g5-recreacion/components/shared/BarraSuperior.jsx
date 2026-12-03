import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from '../../vendor/motion'
import { ArrowRight } from '../../vendor/iconos'
import Boton from '../ui/Boton'
import { BarraProgreso } from '../ui/Animado'
import { EASE_SALIDA, irA } from '../../lib/motion'

export const VISTAS = [
  { id: 'portada', etiqueta: 'Inicio' },
  { id: 'mama-berna', etiqueta: 'Mama Berna' },
  { id: 'don-vidal', etiqueta: 'Don Vidal' },
]

const ANCLAS = {
  'mama-berna': [
    ['carta', 'La carta'],
    ['espacios', 'Espacios'],
    ['como-llegar', 'Cómo llegar'],
    ['la-quinta', 'La quinta'],
  ],
  'don-vidal': [
    ['hierbas', 'Hierbas'],
    ['artesanias', 'Artesanías'],
    ['entregas', 'Entregas'],
    ['maestro', 'El maestro'],
  ],
}

// La acción principal de cada página vive en la barra, como en cualquier sitio que vende.
const ACCION = {
  portada: ['mama-berna', 'Reservar', true],
  'mama-berna': ['reserva', 'Reservar'],
  'don-vidal': ['pedido', 'Pedir'],
}

/** Logo: andenes escalonados y el nombre apilado en la display condensada. */
function Logo() {
  return (
    <span className="flex items-center gap-2 text-acento">
      <svg viewBox="0 0 24 24" className="size-8" aria-hidden>
        <path d="M2 20h20v-3.5h-4V13h-4V9.5h-4V6H6v3.5H2z" fill="currentColor" />
      </svg>
      <span className="font-serif text-[1.05rem] leading-[0.9] uppercase">
        Experiencias
        <br />
        Vivas Cusco
      </span>
    </span>
  )
}

/** Hamburguesa de dos trazos que se vuelve una X. */
function IconoMenu({ abierto }) {
  return (
    <span className="relative block h-3.5 w-7" aria-hidden>
      <motion.span
        className="absolute left-0 h-[3px] w-full rounded-full bg-acento"
        animate={abierto ? { top: '50%', y: '-50%', rotate: 45 } : { top: '0%', y: '0%', rotate: 0 }}
        transition={{ duration: 0.3, ease: EASE_SALIDA }}
      />
      <motion.span
        className="absolute left-0 h-[3px] w-full rounded-full bg-acento"
        animate={abierto ? { top: '50%', y: '-50%', rotate: -45 } : { top: '100%', y: '-100%', rotate: 0 }}
        transition={{ duration: 0.3, ease: EASE_SALIDA }}
      />
    </span>
  )
}

export default function BarraSuperior({ vista, alCambiarVista }) {
  const [abierto, setAbierto] = useState(false)
  const anclas = ANCLAS[vista] ?? []
  const [destino, texto, esVista] = ACCION[vista]

  useEffect(() => {
    if (!abierto) return
    const alTeclear = (e) => e.key === 'Escape' && setAbierto(false)
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [abierto])

  const ir = (accion) => {
    setAbierto(false)
    accion()
  }

  const filas = [
    ...VISTAS.map(({ id, etiqueta }) => ({ clave: id, etiqueta, activa: vista === id, accion: () => alCambiarVista(id) })),
    ...anclas.map(([id, etiqueta]) => ({ clave: `#${id}`, etiqueta, ancla: true, accion: () => irA(id) })),
  ]

  return (
    <header className="relative z-30">
      <div className="relative z-10 bg-hueso/92 backdrop-blur-md">
        <div className="mx-auto grid h-[4.5rem] max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-8">
          <button
            type="button"
            onClick={() => setAbierto((a) => !a)}
            aria-expanded={abierto}
            aria-controls="menu-principal"
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            className="grid size-11 cursor-pointer place-items-center justify-self-start rounded-full"
          >
            <IconoMenu abierto={abierto} />
          </button>

          <button
            type="button"
            onClick={() => ir(() => alCambiarVista('portada'))}
            className="flex h-11 cursor-pointer items-center"
            aria-label="Experiencias Vivas Cusco, inicio"
          >
            <Logo />
          </button>

          <Boton
            tamano="sm"
            className="justify-self-end"
            onClick={() => ir(() => (esVista ? alCambiarVista(destino) : irA(destino)))}
          >
            <ArrowRight className="size-4" strokeWidth={2.25} />
            {texto}
          </Boton>
        </div>
        <BarraProgreso />
      </div>

      <AnimatePresence>
        {abierto && (
          <>
            <motion.div
              key="velo"
              className="absolute inset-x-0 top-full h-[100svh] bg-carbon/20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAbierto(false)}
            />
            <motion.nav
              key="menu"
              id="menu-principal"
              aria-label="Menú principal"
              initial={{ clipPath: 'inset(0 0 100% 0)' }}
              animate={{ clipPath: 'inset(0 0 0% 0)' }}
              exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.25, ease: EASE_SALIDA } }}
              transition={{ duration: 0.45, ease: EASE_SALIDA }}
              className="absolute inset-x-0 top-full bg-hueso shadow-[0_24px_40px_-24px_rgb(46_24_16/0.4)]"
            >
              <ul className="border-t border-linea">
                {filas.map((fila, i) => (
                  <motion.li
                    key={fila.clave}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.04 * i + 0.08, ease: EASE_SALIDA }}
                    className="border-b border-linea"
                  >
                    <button
                      type="button"
                      onClick={() => ir(fila.accion)}
                      aria-current={fila.activa ? 'page' : undefined}
                      className={`flex h-12 w-full cursor-pointer items-center justify-center text-[0.9375rem] font-semibold tracking-[0.03em] uppercase transition-colors duration-150 ${
                        fila.activa
                          ? 'bg-acento text-white'
                          : fila.ancla
                            ? 'text-tinta-2 hover:bg-crema hover:text-carbon'
                            : 'text-carbon hover:bg-crema'
                      }`}
                    >
                      {fila.etiqueta}
                    </button>
                  </motion.li>
                ))}
              </ul>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
