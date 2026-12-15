import { useState } from 'react'
import { AnimatePresence, motion } from '../../vendor/motion'
import { CheckCheck, MessageCircle, Phone } from '../../vendor/iconos'
import Boton from '../../components/ui/Boton'
import { EASE_SALIDA, RESORTE_LAYOUT } from '../../lib/motion'
import { enlaceWhatsApp } from '../../lib/whatsapp'
import { useExperiencias } from '../../store/ExperienciasContext'
import { Filtros, haceCuanto, Titulo, Vacio } from './comunes'

function TarjetaConsulta({ consulta }) {
  const { atenderConsulta } = useExperiencias()
  const atendida = consulta.estado_atencion !== 'no_leido'
  const recibida = haceCuanto(consulta.created_at)
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ layout: RESORTE_LAYOUT, duration: 0.22, ease: EASE_SALIDA }}
      className={`flex flex-col rounded-[1.25rem] border bg-hoja p-5 sm:p-6 ${
        atendida ? 'border-linea' : 'border-maiz-oscuro/60'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {recibida && <p className="text-sm font-semibold text-tinta-3">Llegó {recibida}</p>}
          <p className="mt-1 text-xl font-semibold">{consulta.remitente_nombre}</p>
          <a
            href={`tel:+51${consulta.remitente_telefono}`}
            className="mt-0.5 inline-flex items-center gap-1.5 text-lg text-tinta-2 tabular-nums hover:text-carbon"
          >
            <Phone className="size-4" aria-hidden="true" />
            +51 {consulta.remitente_telefono}
            <span className="sr-only">(llamar)</span>
          </a>
        </div>
        <span
          className={`flex shrink-0 items-center gap-2 pt-1 text-[0.9375rem] font-semibold before:size-2 before:rounded-full before:bg-current ${
            atendida ? 'text-bosque' : 'text-aviso'
          }`}
        >
          {atendida ? 'Respondida' : 'Nueva'}
        </span>
      </div>
      <blockquote className="mt-4 border-l-4 border-maiz pl-4 text-lg text-carbon">
        {consulta.mensaje_consulta}
      </blockquote>
      <div className="mt-auto grid gap-3 pt-5 sm:grid-cols-2">
        <Boton
          as="a"
          variante="whatsapp"
          tamano="lg"
          className={atendida ? 'sm:col-span-2' : ''}
          href={enlaceWhatsApp(
            `51${consulta.remitente_telefono}`,
            `Hola ${consulta.remitente_nombre.split(' ')[0]}, gracias por escribir. Sobre su consulta: `,
          )}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => atenderConsulta(consulta.id)}
        >
          <MessageCircle className="size-5" /> Responder
        </Boton>
        {!atendida && (
          <Boton variante="secundario" tamano="lg" onClick={() => atenderConsulta(consulta.id)}>
            <CheckCheck className="size-5" /> Ya la respondí
          </Boton>
        )}
      </div>
    </motion.li>
  )
}

export default function Dudas({ consultas }) {
  const nuevas = consultas.filter((c) => c.estado_atencion === 'no_leido')
  const [filtro, setFiltro] = useState(nuevas.length ? 'nuevas' : 'todas')
  const lista = filtro === 'nuevas' ? nuevas : consultas

  return (
    <>
      <Titulo bajada="Preguntas que te dejaron los visitantes en tu página. Al responder por WhatsApp quedan como respondidas.">
        Dudas
      </Titulo>
      <Filtros
        etiqueta="Filtrar dudas"
        valor={filtro}
        alCambiar={setFiltro}
        opciones={[
          { id: 'nuevas', texto: 'Sin responder', cantidad: nuevas.length },
          { id: 'todas', texto: 'Todas', cantidad: consultas.length },
        ]}
      />
      {lista.length ? (
        <ul className="grid items-start gap-5 lg:grid-cols-2">
          <AnimatePresence initial={false}>
            {lista.map((c) => (
              <TarjetaConsulta key={c.id} consulta={c} />
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <Vacio
          texto={
            filtro === 'nuevas' ? 'No tienes dudas por responder.' : 'Todavía nadie te ha dejado una duda.'
          }
        />
      )}
    </>
  )
}
