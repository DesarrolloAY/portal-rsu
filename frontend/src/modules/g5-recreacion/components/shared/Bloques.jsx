import { useRef } from 'react'
import { motion } from '../../vendor/motion'
import Imagen from '../ui/Imagen'
import { Aparecer, TextoGigante, useScrollEntre } from '../ui/Animado'
import { EASE_SALIDA } from '../../lib/motion'

// Colores de bloque: el fondo y el tono del texto que va encima.
export const COLORES = {
  rojo: 'bg-acento',
  maiz: 'bg-maiz',
  muna: 'bg-muna',
  arcilla: 'bg-crema',
}

const SUBIR = { type: 'spring', stiffness: 120, damping: 18, mass: 0.9 }

/** Andenes dibujados en línea sobre el bloque, un tono más oscuro que su color. */
function Trazo({ className = '' }) {
  return <div aria-hidden className={`trazo-andenes pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-multiply ${className}`} />
}

/**
 * Tarjeta de destino: bloque de color con la foto en arco que sube desde dentro y asoma por
 * el borde superior (entra al verse; al pasar el puntero se asoma un poco más).
 */
export function TarjetaBloque({ color = 'rojo', foto, alt, etiqueta, onClick, aspecto = 'aspect-[16/11]', children, encuadre }) {
  const Marco = onClick ? 'button' : 'div'
  const ref = useRef(null)
  // Mientras la tarjeta cruza la pantalla, la foto se desliza dentro del arco (parallax).
  const yFoto = useScrollEntre(ref, [0, 1], ['-9%', '9%'])
  return (
    <motion.div
      ref={ref}
      className="group relative"
      initial="oculto"
      whileInView="visible"
      whileHover="encima"
      viewport={{ once: true, amount: 0.3 }}
    >
      <Marco
        {...(onClick ? { type: 'button', onClick, 'aria-label': etiqueta } : {})}
        className={`relative block w-full pt-[9%] focus-visible:outline-offset-4 ${onClick ? 'cursor-pointer' : ''}`}
      >
        <div className={`relative rounded-[1.75rem] ${COLORES[color]} ${aspecto}`}>
          <Trazo className="rounded-[1.75rem]" />
          {/* Recorta abajo y a los lados como el bloque, pero deja asomar la foto por arriba. */}
          <div className="absolute inset-0 [clip-path:inset(-40%_0_0_0_round_0_0_1.75rem_1.75rem)]">
            <motion.div
              variants={{
                oculto: { y: '45%' },
                visible: { y: '0%', transition: SUBIR },
                encima: { y: '-4%', transition: { type: 'spring', stiffness: 260, damping: 20 } },
              }}
              className="absolute bottom-[-6%] left-1/2 h-[118%] w-[56%] -translate-x-1/2 overflow-hidden rounded-t-full border-[6px] border-hoja/90 shadow-[0_24px_48px_-16px_rgb(46_24_16/0.45)]"
            >
              <motion.div style={{ y: yFoto }} className="absolute inset-x-0 -top-[12%] -bottom-[12%]">
                <Imagen
                  src={foto}
                  alt={alt}
                  cubrir
                  oscura
                  className="[&_img]:object-[var(--encuadre)]"
                  estilo={encuadre ? { '--encuadre': encuadre } : undefined}
                />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </Marco>
      <p className="mt-5 text-center font-serif text-[1.75rem] leading-none sm:text-[2rem]">{etiqueta}</p>
      {children}
    </motion.div>
  )
}

/**
 * Portada de un lugar: bloque de color redondeado, la palabra gigante en blanco detrás y la
 * foto en arco subiendo delante. Debajo, migas, titular, bajada y acciones, centrados.
 */
export function HeroBloque({ color = 'rojo', palabra, foto, alt, migas, titulo, bajada, children, encuadre }) {
  // Ajusta la palabra al ancho del bloque según su número de letras.
  const tam = `min(${(92 / (palabra.length * 0.46)).toFixed(1)}cqw, 19rem)`
  const ref = useRef(null)
  // Al bajar: la palabra se hunde y se apaga, la foto se acerca y el bloque se encoge un poco.
  const fin = ['start start', 'end start']
  const yPalabra = useScrollEntre(ref, [0, 1], ['0%', '45%'], fin)
  const luzPalabra = useScrollEntre(ref, [0, 0.8], [1, 0.15], fin)
  const zoomFoto = useScrollEntre(ref, [0, 1], [1, 1.18], fin)
  const escalaBloque = useScrollEntre(ref, [0, 1], [1, 0.94], fin)
  return (
    <section className="seccion pt-3">
      <motion.div ref={ref} style={{ scale: escalaBloque }} className={`relative h-[clamp(21rem,60svh,36rem)] overflow-hidden rounded-[2rem] [container-type:inline-size] ${COLORES[color]}`}>
        <Trazo />
        <motion.div style={{ y: yPalabra, opacity: luzPalabra }} className="absolute inset-x-0 top-[11%]">
          <TextoGigante
            as="p"
            aria-hidden
            texto={palabra}
            className="text-center font-serif leading-[0.85] text-white"
            style={{ fontSize: tam }}
          />
        </motion.div>
        <motion.div
          initial={{ y: '70%' }}
          animate={{ y: '0%' }}
          transition={{ ...SUBIR, delay: 0.35 }}
          className="absolute bottom-0 left-1/2 h-[72%] w-[62%] sm:h-[76%] sm:w-[min(44%,22rem)] -translate-x-1/2 overflow-hidden rounded-t-full border-[8px] border-b-0 border-hoja/90 shadow-[0_30px_60px_-20px_rgb(46_24_16/0.5)]"
        >
          <motion.div style={{ scale: zoomFoto }} className="absolute inset-0">
            <Imagen
              src={foto}
              alt={alt}
              prioridad
              cubrir
              oscura
              className="[&_img]:object-[var(--encuadre)]"
              estilo={encuadre ? { '--encuadre': encuadre } : undefined}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      <Aparecer className="mx-auto mt-10 max-w-3xl text-center" retraso={0.2}>
        {migas && (
          <p className="text-sm font-semibold tracking-[0.04em] text-acento uppercase">
            {migas[0]} <span className="text-carbon">→ {migas[1]}</span>
          </p>
        )}
        <h1 className="mt-4 text-[2.5rem] text-acento sm:text-[3.75rem]">{titulo}</h1>
        {bajada && <p className="mx-auto mt-5 max-w-xl text-lg text-tinta-2">{bajada}</p>}
        {children}
      </Aparecer>
    </section>
  )
}

/** Ficha redondeada de información (como las de cada local): título, líneas y una acción. */
export function Ficha({ titulo, children, accion, className = '' }) {
  return (
    <div className={`flex flex-col rounded-[1.5rem] bg-crema p-6 sm:p-8 ${className}`}>
      <h3 className="font-serif text-[1.5rem] leading-none">{titulo}</h3>
      <div className="mt-3 flex-1 text-tinta-2">{children}</div>
      {accion && <div className="mt-6">{accion}</div>}
    </div>
  )
}

/** Transición de salida reutilizable para listas que entran escalonadas. */
export const escalon = (i) => ({ duration: 0.6, delay: 0.05 * i, ease: EASE_SALIDA })
