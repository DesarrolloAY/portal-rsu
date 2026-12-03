import { useState } from 'react'
import { AnimatePresence, motion } from '../../vendor/motion'
import { Check, CheckCheck, MessageCircle, Phone, X } from '../../vendor/iconos'
import { toast } from '../../vendor/toast'
import Boton from '../../components/ui/Boton'
import { fechaLarga, hora12, soles } from '../../lib/format'
import { EASE_SALIDA, RESORTE_LAYOUT } from '../../lib/motion'
import { enlaceWhatsApp } from '../../lib/whatsapp'
import { useExperiencias } from '../../store/ExperienciasContext'
import { ESTADO, Filtros, haceCuanto, Titulo, Vacio } from './comunes'

const FILTROS = {
  pendiente: (s) => s.estado_solicitud === 'pendiente',
  confirmada: (s) => s.estado_solicitud === 'confirmada',
  historial: (s) => !['pendiente', 'confirmada'].includes(s.estado_solicitud),
}

// Las aceptadas se ordenan por la fecha en que hay que atenderlas; el resto, la más nueva primero.
const porFecha = (a, b) =>
  `${a.fecha_reserva ?? '9999'}${a.hora_llegada ?? ''}`.localeCompare(
    `${b.fecha_reserva ?? '9999'}${b.hora_llegada ?? ''}`,
  )

function mensajeWhatsApp(solicitud) {
  const nombre = solicitud.cliente_nombre.split(' ')[0]
  const reserva = solicitud.tipo_operacion === 'reserva_quinta'
  switch (solicitud.estado_solicitud) {
    case 'confirmada':
      return reserva
        ? `Hola ${nombre}, su reserva está confirmada. Le esperamos.`
        : `Hola ${nombre}, su pedido está confirmado. Coordinemos la entrega.`
    case 'completada':
      return `Hola ${nombre}, gracias por su visita. Esperamos verle pronto.`
    case 'pendiente':
      return `Hola ${nombre}, recibimos su solicitud. `
    default:
      return `Hola ${nombre}, lamentablemente no podremos atender su solicitud esta vez.`
  }
}

function TarjetaSolicitud({ solicitud }) {
  const { catalogo, solicitud_detalles, cambiarEstadoSolicitud } = useExperiencias()
  // Cancelar una solicitud aceptada pide una segunda confirmación en la misma tarjeta.
  const [confirmarCancelar, setConfirmarCancelar] = useState(false)
  const estado = ESTADO[solicitud.estado_solicitud]
  const detalles = solicitud_detalles.filter((d) => d.solicitud_id === solicitud.id)
  const titulo = (id) => catalogo.find((c) => c.id === id)?.titulo ?? 'Producto retirado'
  const esReserva = solicitud.tipo_operacion === 'reserva_quinta'
  const recibida = haceCuanto(solicitud.created_at)

  const cambiar = (nuevo) => {
    cambiarEstadoSolicitud(solicitud.id, nuevo)
    const quien = solicitud.cliente_nombre
    const textos = {
      confirmada: `Aceptaste la solicitud de ${quien}`,
      rechazada: `Rechazaste la solicitud de ${quien}`,
      completada: `Marcaste como atendida la solicitud de ${quien}`,
      cancelada: `Cancelaste la solicitud de ${quien}`,
    }
    if (nuevo === 'confirmada' || nuevo === 'completada') toast.success(textos[nuevo])
    else toast(textos[nuevo], { description: 'Avísale por WhatsApp desde la tarjeta.' })
    setConfirmarCancelar(false)
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ layout: RESORTE_LAYOUT, duration: 0.22, ease: EASE_SALIDA }}
      className={`flex flex-col rounded-[1.25rem] border bg-hoja p-5 sm:p-6 ${
        solicitud.estado_solicitud === 'pendiente' ? 'border-maiz-oscuro/60' : 'border-linea'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-tinta-3">
            {esReserva ? 'Reserva' : 'Pedido'}
            {recibida && ` recibida ${recibida}`}
          </p>
          <p className="mt-1 text-xl leading-snug font-semibold">{solicitud.cliente_nombre}</p>
          <a
            href={`tel:+51${solicitud.cliente_telefono}`}
            className="mt-0.5 inline-flex items-center gap-1.5 text-lg text-tinta-2 tabular-nums hover:text-carbon"
          >
            <Phone className="size-4" aria-hidden="true" />
            +51 {solicitud.cliente_telefono}
            <span className="sr-only">(llamar)</span>
          </a>
        </div>
        <span
          className={`flex shrink-0 items-center gap-2 pt-1 text-[0.9375rem] font-semibold before:size-2 before:rounded-full before:bg-current ${estado.clase}`}
        >
          {estado.texto}
        </span>
      </div>

      {esReserva && solicitud.fecha_reserva && (
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-y border-linea py-3 text-lg">
          <dt className="text-tinta-2">Día</dt>
          <dd className="first-letter:uppercase">{fechaLarga(solicitud.fecha_reserva)}</dd>
          <dt className="text-tinta-2">{solicitud.cantidad_personas ? 'Llegan' : 'Recogen'}</dt>
          <dd className="tabular-nums">{hora12(solicitud.hora_llegada)}</dd>
          <dt className="text-tinta-2">Personas</dt>
          <dd className="tabular-nums">{solicitud.cantidad_personas ?? 'Solo platos para recoger'}</dd>
        </dl>
      )}

      <ul className="mt-4 space-y-1.5 text-lg">
        {detalles.map((d) => (
          <li key={d.id} className="flex justify-between gap-3">
            <span>
              <span className="text-tinta-3 tabular-nums">{d.cantidad} ×</span> {titulo(d.catalogo_id)}
            </span>
            {d.precio_unitario_historico > 0 && (
              <span className="shrink-0 text-tinta-2 tabular-nums">
                {soles(d.cantidad * d.precio_unitario_historico)}
              </span>
            )}
          </li>
        ))}
      </ul>

      {solicitud.notas_especiales && (
        <p className="mt-4 rounded-xl bg-crema px-4 py-3 text-[1.0625rem] text-carbon">
          <span className="font-semibold">Nota: </span>
          {solicitud.notas_especiales}
        </p>
      )}

      <div className="mt-4 flex items-baseline justify-between border-t border-carbon/70 pt-4">
        <span className="text-lg font-medium">Total estimado</span>
        <span className="text-2xl font-semibold tabular-nums">{soles(solicitud.monto_total_estimado)}</span>
      </div>

      <div className="mt-auto pt-5">
        {solicitud.estado_solicitud === 'pendiente' && (
          <div className="grid grid-cols-2 gap-3">
            <Boton variante="peligro" tamano="lg" onClick={() => cambiar('rechazada')}>
              <X className="size-5" /> Rechazar
            </Boton>
            <Boton variante="whatsapp" tamano="lg" onClick={() => cambiar('confirmada')}>
              <Check className="size-5" /> Aceptar
            </Boton>
          </div>
        )}

        {solicitud.estado_solicitud === 'confirmada' && (
          <div className="grid grid-cols-2 gap-3">
            <Boton variante="whatsapp" tamano="lg" onClick={() => cambiar('completada')}>
              <CheckCheck className="size-5" /> Ya la atendí
            </Boton>
            <Boton
              as="a"
              variante="secundario"
              tamano="lg"
              href={enlaceWhatsApp(`51${solicitud.cliente_telefono}`, mensajeWhatsApp(solicitud))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-5" /> WhatsApp
            </Boton>
          </div>
        )}

        {!['pendiente', 'confirmada'].includes(solicitud.estado_solicitud) && (
          <Boton
            as="a"
            variante="secundario"
            tamano="lg"
            className="w-full"
            href={enlaceWhatsApp(`51${solicitud.cliente_telefono}`, mensajeWhatsApp(solicitud))}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="size-5" /> Escribir por WhatsApp
          </Boton>
        )}

        {solicitud.estado_solicitud === 'confirmada' && (
          <div className="mt-3 min-h-11">
            <AnimatePresence mode="wait" initial={false}>
              {confirmarCancelar ? (
                <motion.div
                  key="confirmar"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-acento-suave px-4 py-2"
                >
                  <span className="text-[0.9375rem] font-medium text-carbon">
                    ¿Cancelar {esReserva ? 'la reserva' : 'el pedido'} de{' '}
                    {solicitud.cliente_nombre.split(' ')[0]}?
                  </span>
                  <span className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmarCancelar(false)}
                      className="h-9 cursor-pointer rounded-full px-3 text-sm font-semibold text-tinta-2 hover:text-carbon"
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() => cambiar('cancelada')}
                      className="h-9 cursor-pointer rounded-full bg-rojo px-4 text-sm font-semibold text-white hover:bg-rojo-oscuro"
                    >
                      Sí, cancelar
                    </button>
                  </span>
                </motion.div>
              ) : (
                <motion.button
                  key="cancelar"
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => setConfirmarCancelar(true)}
                  className="h-11 w-full cursor-pointer rounded-full text-[0.9375rem] font-semibold text-tinta-2 underline-offset-4 hover:text-rojo hover:underline"
                >
                  Cancelar {esReserva ? 'reserva' : 'pedido'}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.li>
  )
}

export default function Solicitudes({ solicitudes, filtro, alCambiarFiltro }) {
  const cuenta = (id) => solicitudes.filter(FILTROS[id]).length
  const lista = solicitudes.filter(FILTROS[filtro])
  if (filtro === 'confirmada') lista.sort(porFecha)

  const vacio = {
    pendiente: 'No hay solicitudes por responder. Las nuevas aparecen aquí apenas llegan.',
    confirmada: 'No tienes solicitudes aceptadas por atender.',
    historial: 'Aquí quedarán las solicitudes atendidas, rechazadas o canceladas.',
  }

  return (
    <>
      <Titulo bajada="Acepta o rechaza lo que llega y marca como atendido lo que ya entregaste.">
        Solicitudes
      </Titulo>
      <Filtros
        etiqueta="Filtrar solicitudes"
        valor={filtro}
        alCambiar={alCambiarFiltro}
        opciones={[
          { id: 'pendiente', texto: 'Por responder', cantidad: cuenta('pendiente') },
          { id: 'confirmada', texto: 'Aceptadas', cantidad: cuenta('confirmada') },
          { id: 'historial', texto: 'Historial', cantidad: cuenta('historial') },
        ]}
      />
      {lista.length ? (
        <ul className="grid items-start gap-5 lg:grid-cols-2">
          <AnimatePresence initial={false}>
            {lista.map((s) => (
              <TarjetaSolicitud key={s.id} solicitud={s} />
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <Vacio texto={vacio[filtro]} />
      )}
    </>
  )
}
