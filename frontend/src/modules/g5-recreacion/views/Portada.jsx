import { useRef } from 'react'
import { motion } from '../vendor/motion'
import { ArrowRight } from '../vendor/iconos'
import { TarjetaBloque } from '../components/shared/Bloques'
import PieDePagina from '../components/shared/PieDePagina'
import Boton from '../components/ui/Boton'
import { Aparecer, CintaScroll, TextoGigante, useScrollEntre } from '../components/ui/Animado'
import { urlDe } from '../data/fotos'
import { EASE_SALIDA, irA } from '../lib/motion'

// Lo que se vive en el valle, contado como experiencia (no como lista de empresas):
// un bloque de color por destino, como las sedes de la referencia.
const EXPERIENCIAS = [
  { color: 'rojo', foto: ['lechon', 'Lechón al horno con tamal, moraya y rocoto relleno'], etiqueta: 'Almuerzo en Tipón', vista: 'mama-berna', ancla: 'carta' },
  { color: 'maiz', foto: ['tiponAndenes', 'Explanada de césped frente a los andenes de Tipón'], etiqueta: 'Los andenes', vista: 'mama-berna', ancla: 'como-llegar' },
  { color: 'muna', foto: ['muna', 'Ramas de muña fresca'], etiqueta: 'Hierbas de altura', vista: 'don-vidal', ancla: 'hierbas' },
  { color: 'rojo', foto: ['cucharas', 'Cucharas y cuencos tallados en madera'], etiqueta: 'Tallados y tejidos', vista: 'don-vidal', ancla: 'artesanias' },
]

// Es una secuencia real, por eso va numerada.
const PASOS = [
  ['Eliges', 'Una mesa para el domingo, platos para recoger, un atado de muña o una pieza tallada.'],
  ['Te confirman', 'Tu solicitud llega al WhatsApp de quien cocina o cosecha, y te responde por ahí mismo.'],
  ['Pagas allá', 'En la quinta el día de tu visita, o al recibir tu pedido en Cusco. Sin adelantos.'],
]

export default function Portada({ alCambiarVista }) {
  const abrir = (vista, ancla) => {
    alCambiarVista(vista)
    if (ancla) setTimeout(() => irA(ancla), 400)
  }
  // El titular sube más lento que la página y se desvanece al bajar.
  const refTitular = useRef(null)
  const fin = ['start start', 'end start']
  const yTitular = useScrollEntre(refTitular, [0, 1], ['0%', '35%'], fin)
  const luzTitular = useScrollEntre(refTitular, [0, 0.9], [1, 0], fin)

  return (
    <>
      <section ref={refTitular} className="seccion relative pt-10 pb-16 sm:pt-14 sm:pb-24">
        <motion.div style={{ y: yTitular, opacity: luzTitular }}>
          <TextoGigante
            texto="El Valle Sur se vive en familia"
            className="text-[clamp(3.5rem,13.5vw,11rem)] leading-[0.86] text-acento"
          />
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55, ease: EASE_SALIDA }}
          className="mx-auto mt-10 max-w-xl text-center text-lg text-tinta-2"
        >
          Almuerzos al horno de barro en Tipón, hierbas de altura y tallados de San Jerónimo. Reservas
          o pides por WhatsApp y pagas allá, sin adelantos.
        </motion.p>
      </section>

      <section id="experiencias" className="seccion pb-20 sm:pb-28">
        <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 sm:gap-y-16">
          {EXPERIENCIAS.map((e) => (
            <li key={e.etiqueta}>
              <TarjetaBloque
                color={e.color}
                foto={urlDe(e.foto[0], 960)}
                alt={e.foto[1]}
                etiqueta={e.etiqueta}
                onClick={() => abrir(e.vista, e.ancla)}
              />
            </li>
          ))}
        </ul>
      </section>

      <CintaScroll
        className="mb-16 sm:mb-24"
        filas={[
          { texto: 'Horno de barro', clase: 'text-acento' },
          { texto: 'Hierbas de altura', clase: 'text-muna' },
        ]}
      />

      <section className="seccion pb-20 sm:pb-28">
        <Aparecer>
          <h2 className="text-center text-[clamp(2.75rem,8vw,6rem)] text-acento">Así se reserva</h2>
        </Aparecer>
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {PASOS.map(([titulo, texto], i) => (
            <Aparecer as="li" key={titulo} retraso={0.1 * i} className="rounded-[1.5rem] bg-crema p-7 sm:p-8">
              <span className="font-serif text-[4.5rem] leading-none text-acento tabular-nums">{i + 1}</span>
              <h3 className="mt-4 font-serif text-[1.75rem] leading-none">{titulo}</h3>
              <p className="mt-3 text-tinta-2">{texto}</p>
            </Aparecer>
          ))}
        </ol>
        <Aparecer className="mt-12 flex justify-center">
          <Boton tamano="lg" onClick={() => alCambiarVista('mama-berna')}>
            <ArrowRight className="size-[18px]" strokeWidth={2.25} />
            Reservar el almuerzo del domingo
          </Boton>
        </Aparecer>
      </section>

      <PieDePagina />
    </>
  )
}
