import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from '../../vendor/motion'
import { AlertTriangle, MessageCircle } from '../../vendor/iconos'
import { toast } from '../../vendor/toast'
import Comanda, { TotalComanda } from '../../components/shared/Comanda'
import ConfirmacionWhatsApp from '../../components/shared/ConfirmacionWhatsApp'
import LineaCarrito from '../../components/shared/LineaCarrito'
import Boton from '../../components/ui/Boton'
import Campo, { CampoTelefono, claseControl } from '../../components/ui/Campo'
import Contador from '../../components/ui/Contador'
import Encabezado from '../../components/ui/Encabezado'
import NumeroAnimado from '../../components/ui/NumeroAnimado'
import { esFinDeSemana, fechaLarga, hora12, horasHasta, hoySQL, soles, telefonoValido } from '../../lib/format'
import { EASE_SALIDA, irA, enfocarPrimerError } from '../../lib/motion'
import { enlaceWhatsApp, mensajeReserva } from '../../lib/whatsapp'
import { useExperiencias } from '../../store/ExperienciasContext'

const GRUPO_GRANDE = 10
const HORAS_GRUPO_GRANDE = 48

// Las tres formas de reservar. La modalidad no es una columna: se deduce de los detalles
// (con espacio = mesa; con platos = platos; sin espacio y sin personas = solo platos para recoger).
export const MODALIDADES = [
  { id: 'mesa', titulo: 'Solo mesa', texto: 'Reservas tu sitio y pides allá' },
  { id: 'ambos', titulo: 'Mesa y platos', texto: 'Tu comida sale del horno al llegar' },
  { id: 'platos', titulo: 'Solo platos', texto: 'Los encargas y los recoges en la quinta' },
]

function SelectorModalidad({ valor, alCambiar }) {
  return (
    <div role="radiogroup" aria-label="Qué quieres reservar" className="grid gap-3 sm:grid-cols-3">
      {MODALIDADES.map((m) => {
        const activa = valor === m.id
        return (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={activa}
            onClick={() => alCambiar(m.id)}
            className={`min-h-11 cursor-pointer rounded-[1.25rem] border-2 p-4 text-left transition-colors duration-150 sm:p-5 ${
              activa ? 'border-acento bg-acento-suave' : 'border-transparent bg-crema hover:border-carbon/30'
            }`}
          >
            <span className="flex items-center gap-2.5 font-medium">
              <span
                aria-hidden
                className={`grid size-[18px] shrink-0 place-items-center rounded-full border-2 ${activa ? 'border-acento' : 'border-tinta-3'}`}
              >
                {activa && <span className="size-2 rounded-full bg-acento" />}
              </span>
              {m.titulo}
            </span>
            <span className="mt-1 block pl-7 text-[0.9375rem] text-tinta-2">{m.texto}</span>
          </button>
        )
      })}
    </div>
  )
}

function Paso({ numero, titulo }) {
  return (
    <div className="mb-6">
      <p className="text-sm text-tinta-3 tabular-nums">Paso {numero} de 2</p>
      <h3 className="mt-1 font-serif text-[2rem] leading-none">{titulo}</h3>
    </div>
  )
}


export default function Reserva({ emprendedor, espacios, reserva, setReserva, carrito, resaltarEspacio }) {
  const { catalogo, registrarSolicitud } = useExperiencias()
  const [errores, setErrores] = useState({})
  const [confirmacion, setConfirmacion] = useState(null)
  const ultima = useRef(null)
  if (confirmacion) ultima.current = confirmacion
  const vista = confirmacion ?? ultima.current

  const espacio = espacios.find((e) => e.id === Number(reserva.espacio_id))
  const conMesa = reserva.modalidad !== 'platos'
  const conPlatos = reserva.modalidad !== 'mesa'
  const lineasEnviadas = conPlatos ? carrito.lineas : []
  const montoEnviado = conPlatos ? carrito.monto_total_estimado : 0

  const cambiar = (campo) => (valor) => {
    setReserva((r) => ({ ...r, [campo]: valor }))
    setErrores((e) => ({ ...e, [campo]: undefined }))
  }

  // Avisos: no bloquean el envío, pero Mama Berna debe confirmarlos.
  const avisos = useMemo(() => {
    const lista = []
    if (!reserva.fecha_reserva) return lista
    const horas = horasHasta(reserva.fecha_reserva, reserva.hora_llegada)
    if (horas < 0) return lista
    if (!esFinDeSemana(reserva.fecha_reserva))
      lista.push('La quinta abre sábados, domingos y feriados: confirma que tu fecha sea feriado.')
    if (conMesa && reserva.cantidad_personas > GRUPO_GRANDE && horas < HORAS_GRUPO_GRANDE)
      lista.push(
        `Para más de ${GRUPO_GRANDE} personas pedimos ${HORAS_GRUPO_GRANDE} h de anticipación. Mama Berna confirmará si alcanza a hornear para tu grupo.`,
      )
    const apurados = [conMesa ? espacio : null, ...lineasEnviadas.map((l) => l.item)].filter(
      (item) => item && item.anticipacion_minima_horas > horas,
    )
    if (apurados.length)
      lista.push(
        `Con tan poca anticipación queda por confirmar: ${apurados.map((i) => i.titulo).join(', ')}.`,
      )
    return lista
  }, [reserva, espacio, conMesa, lineasEnviadas])

  const validar = () => {
    const e = {}
    if (!reserva.fecha_reserva) e.fecha_reserva = 'Elige el día de tu visita'
    else if (reserva.fecha_reserva < hoySQL()) e.fecha_reserva = 'Esa fecha ya pasó'
    if (!reserva.hora_llegada) e.hora_llegada = conMesa ? 'Indica tu hora de llegada' : 'Indica a qué hora recoges'
    else if (reserva.hora_llegada < emprendedor.hora_apertura || reserva.hora_llegada > emprendedor.hora_cierre)
      e.hora_llegada = `Atendemos de ${hora12(emprendedor.hora_apertura)} a ${hora12(emprendedor.hora_cierre)}`
    else if (reserva.fecha_reserva && !e.fecha_reserva && horasHasta(reserva.fecha_reserva, reserva.hora_llegada) < 0)
      e.hora_llegada = 'Esa hora ya pasó'
    if (conMesa && !espacio) e.espacio_id = 'Elige dónde quieres sentarte'
    else if (conMesa && reserva.cantidad_personas > espacio.cupo_maximo_personas)
      e.cantidad_personas = `Este espacio recibe hasta ${espacio.cupo_maximo_personas} personas`
    if (reserva.cliente_nombre.trim().length < 3) e.cliente_nombre = 'Escribe tu nombre y apellido'
    if (!telefonoValido(reserva.cliente_telefono))
      e.cliente_telefono = 'Celular de 9 dígitos que empiece en 9'
    return e
  }

  const revisar = () => {
    if (conPlatos && carrito.lineas.length === 0) {
      toast.error('Todavía no elegiste platos', {
        description: 'Agrega al menos uno desde la carta, o cambia a "Solo mesa".',
      })
      irA('carta')
      return
    }
    const e = validar()
    setErrores(e)
    if (Object.keys(e).length) {
      toast.error('Faltan algunos datos de tu visita', {
        description: Object.values(e)[0],
      })
      enfocarPrimerError('reserva')
      return
    }
    // Fila de `turismo_solicitudes` con sus `turismo_solicitud_detalles`.
    const solicitud = {
      emprendedor_usuario_id: emprendedor.usuario_id,
      tipo_operacion: emprendedor.tipo_operacion,
      cliente_nombre: reserva.cliente_nombre.trim(),
      cliente_telefono: reserva.cliente_telefono,
      fecha_reserva: reserva.fecha_reserva,
      hora_llegada: reserva.hora_llegada,
      cantidad_personas: conMesa ? reserva.cantidad_personas : null,
      notas_especiales: reserva.notas_especiales.trim() || null,
      monto_total_estimado: montoEnviado,
    }
    // El espacio elegido viaja como un detalle más, junto a los platos.
    const detalles = [
      ...(conMesa ? [{ catalogo_id: espacio.id, cantidad: 1, precio_unitario_historico: espacio.precio_referencial }] : []),
      ...lineasEnviadas.map(({ catalogo_id, cantidad, precio_unitario_historico }) => ({
        catalogo_id,
        cantidad,
        precio_unitario_historico,
      })),
    ]
    const mensaje = mensajeReserva({ solicitud, detalles, catalogo, emprendedor, avisos })
    setConfirmacion({ solicitud, detalles, mensaje, avisos, lineas: lineasEnviadas, espacio: conMesa ? espacio : null })
  }

  const enviar = () => {
    registrarSolicitud(confirmacion.solicitud, confirmacion.detalles)
    setConfirmacion(null)
    setReserva((r) => ({ ...r, notas_especiales: '' }))
    toast.success('Solicitud registrada', {
      description: 'Termina de enviarla en WhatsApp. Mama Berna te confirmará por ahí.',
    })
  }


  return (
    <section id="reserva" className="seccion py-20 sm:py-28">
      <Encabezado
        titulo="Reserva tu mesa, tus platos o las dos cosas"
        bajada="Mama Berna te confirma por WhatsApp. Pagas en la quinta, el día que vienes."
      />

      <SelectorModalidad valor={reserva.modalidad} alCambiar={cambiar('modalidad')} />
      <div className="mb-10" />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
        {/* ── Paso 1: datos de la visita ── */}
        <div className="rounded-[1.75rem] bg-crema p-5 sm:p-8">
          <Paso numero={1} titulo={conMesa ? 'Datos de tu visita' : 'Datos del recojo'} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo
              etiqueta={conMesa ? 'Fecha de visita' : 'Fecha de recojo'}
              ayuda="Sábados, domingos o feriados"
              error={errores.fecha_reserva}
              className="sm:col-span-2"
            >
              {({ className, ...a11y }) => (
                <input
                  {...a11y}
                  type="date"
                  min={hoySQL()}
                  value={reserva.fecha_reserva}
                  onChange={(e) => cambiar('fecha_reserva')(e.target.value)}
                  className={`${className} h-12 tabular-nums`}
                />
              )}
            </Campo>

            <Campo etiqueta={conMesa ? 'Hora estimada de llegada' : 'Hora de recojo'} error={errores.hora_llegada} className={conMesa ? '' : 'sm:col-span-2'}>
              {({ className, ...a11y }) => (
                <input
                  {...a11y}
                  type="time"
                  min={emprendedor.hora_apertura}
                  max={emprendedor.hora_cierre}
                  step={900}
                  value={reserva.hora_llegada}
                  onChange={(e) => cambiar('hora_llegada')(e.target.value)}
                  className={`${className} h-12 tabular-nums`}
                />
              )}
            </Campo>

            {conMesa && (
              <>
            <Campo etiqueta="Cantidad de personas" error={errores.cantidad_personas}>
              {({ id, className, ...a11y }) => (
                <div
                  id={id}
                  {...a11y}
                  className={`${claseControl(Boolean(errores.cantidad_personas))} flex h-12 items-center justify-center px-1!`}
                >
                  <Contador
                    valor={reserva.cantidad_personas}
                    min={1}
                    max={30}
                    etiqueta="personas"
                    alRestar={() => cambiar('cantidad_personas')(reserva.cantidad_personas - 1)}
                    alSumar={() => cambiar('cantidad_personas')(reserva.cantidad_personas + 1)}
                  />
                </div>
              )}
            </Campo>

            <Campo
              etiqueta="Espacio preferido en la quinta"
              error={errores.espacio_id}
              className="sm:col-span-2"
            >
              {({ className, ...a11y }) => (
                <select
                  {...a11y}
                  value={reserva.espacio_id}
                  onChange={(e) => cambiar('espacio_id')(e.target.value)}
                  className={`${className} h-12 cursor-pointer ${resaltarEspacio ? 'border-acento! bg-acento-suave!' : ''}`}
                >
                  <option value="">Elige un espacio</option>
                  {espacios.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.titulo} (hasta {e.cupo_maximo_personas})
                    </option>
                  ))}
                </select>
              )}
            </Campo>

              </>
            )}

            <Campo etiqueta="Nombre completo" error={errores.cliente_nombre}>
              {({ className, ...a11y }) => (
                <input
                  {...a11y}
                  type="text"
                  autoComplete="name"
                  placeholder="Carlos Mendoza"
                  value={reserva.cliente_nombre}
                  onChange={(e) => cambiar('cliente_nombre')(e.target.value)}
                  className={`${className} h-12`}
                />
              )}
            </Campo>

            <CampoTelefono
              etiqueta="Celular con WhatsApp"
              error={errores.cliente_telefono}
              valor={reserva.cliente_telefono}
              alCambiar={cambiar('cliente_telefono')}
            />

            <Campo etiqueta="Notas especiales para la Sra. Epifania" opcional className="sm:col-span-2">
              {({ className, ...a11y }) => (
                <textarea
                  {...a11y}
                  rows={3}
                  placeholder="Asiento para la abuela cerca de la sombra, silla para bebé, celebramos un cumpleaños"
                  value={reserva.notas_especiales}
                  onChange={(e) => cambiar('notas_especiales')(e.target.value)}
                  className={`${className} resize-none py-3`}
                />
              )}
            </Campo>
          </div>
        </div>

        {/* ── Paso 2: la comanda viva ── */}
        <div className="lg:sticky lg:top-36">
          <Paso numero={2} titulo={conPlatos ? 'Tus platos' : 'Tu mesa'} />
          <Comanda
            titulo="Quinta Mama Berna"
            encabezado={conMesa ? `Mesa para ${reserva.cantidad_personas}` : 'Para recoger'}
            datos={[
              ['Día', reserva.fecha_reserva ? fechaLarga(reserva.fecha_reserva).replace(/ de \d{4}$/, '') : 'Por elegir'],
              [conMesa ? 'Llegan' : 'Recogen', hora12(reserva.hora_llegada) || 'Por elegir'],
              ...(conMesa ? [['Espacio', espacio?.titulo ?? 'Por elegir']] : []),
            ]}
            pie={
              conPlatos ? (
                <TotalComanda etiqueta="Total estimado de platos">
                  <NumeroAnimado valor={carrito.monto_total_estimado} formato={soles} />
                </TotalComanda>
              ) : null
            }
          >
            {!conPlatos ? (
              <p className="py-5 text-[0.9375rem] text-tinta-2">
                Pides en la quinta al llegar.
                {carrito.lineas.length > 0 &&
                  ` Tienes ${carrito.unidades} ${carrito.unidades === 1 ? 'plato elegido' : 'platos elegidos'}: elige "Mesa y platos" para que se horneen antes.`}
              </p>
            ) : (
            <ul className="py-1">
              <AnimatePresence mode="popLayout" initial={false}>
                {carrito.lineas.map((linea) => (
                  <LineaCarrito key={linea.catalogo_id} linea={linea} alCambiar={carrito.cambiarCantidad} />
                ))}
                {carrito.lineas.length === 0 && (
                  <motion.li
                    key="vacio"
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    className="py-5"
                  >
                    <p className="text-[0.9375rem] text-tinta-2">
                      Todavía no elegiste platos. Agrégalos desde la carta y aparecen aquí.
                    </p>
                    <button
                      type="button"
                      onClick={() => irA('carta')}
                      className="mt-2 -ml-1 h-11 cursor-pointer rounded-lg px-1 text-[0.9375rem] font-medium text-acento-oscuro underline decoration-acento/40 underline-offset-4 transition-colors hover:decoration-acento"
                    >
                      Ver la carta
                    </button>
                  </motion.li>
                )}
              </AnimatePresence>
            </ul>
            )}
          </Comanda>
          <p className="mt-6 text-[0.9375rem] text-tinta-2">
            {conMesa
              ? 'Pagas en la quinta el día de tu visita. La Sra. Epifania revisa la solicitud y te confirma por WhatsApp.'
              : 'Pagas al recoger. La Sra. Epifania te confirma por WhatsApp a qué hora estarán listos.'}
          </p>
        </div>

      </div>

      {/* ── Avisos y envío ── */}
        <div className="mt-10">
          <AnimatePresence initial={false}>
            {avisos.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE_SALIDA }}
                role="status"
              >
                <div className="mb-5 flex gap-3 rounded-xl border border-aviso/30 bg-hoja p-4 text-[0.9375rem]">
                  <AlertTriangle className="mt-0.5 size-[18px] shrink-0 text-aviso" strokeWidth={1.75} />
                  <ul className="space-y-1.5">
                    {avisos.map((aviso) => (
                      <li key={aviso}>{aviso}</li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="flex flex-col gap-3 border-t border-linea pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.9375rem] text-tinta-2">Atención directa y personalizada por los anfitriones de la quinta</p>
            <Boton variante="whatsapp" tamano="lg" onClick={revisar} className="h-auto! min-h-12 py-3">
              <MessageCircle className="size-[18px] shrink-0" strokeWidth={1.75} />
              {reserva.modalidad === 'platos' ? 'Enviar encargo a Mama Berna' : 'Enviar reserva a Mama Berna'}
            </Boton>
          </div>
        </div>

      <ConfirmacionWhatsApp
        abierto={Boolean(confirmacion)}
        alCerrar={() => setConfirmacion(null)}
        alEnviar={enviar}
        titulo={vista?.espacio ? 'Revisa tu reserva' : 'Revisa tu encargo'}
        subtitulo="Así llegará a Mama Berna. Nada se envía hasta que lo confirmes en WhatsApp"
        destinatario={emprendedor.nombre_corto}
        datos={
          vista
            ? [
                { etiqueta: 'Fecha', valor: fechaLarga(vista.solicitud.fecha_reserva) },
                { etiqueta: vista.espacio ? 'Llegada' : 'Recojo', valor: hora12(vista.solicitud.hora_llegada) },
                ...(vista.espacio
                  ? [
                      { etiqueta: 'Personas', valor: vista.solicitud.cantidad_personas },
                      { etiqueta: 'Espacio', valor: vista.espacio.titulo },
                    ]
                  : []),
                { etiqueta: 'A nombre de', valor: vista.solicitud.cliente_nombre },
                { etiqueta: 'Celular', valor: `+51 ${vista.solicitud.cliente_telefono}` },
              ]
            : []
        }
        lineas={vista?.lineas}
        total={vista?.solicitud.monto_total_estimado}
        etiquetaTotal="Total estimado de platos"
        avisos={vista?.avisos}
        mensaje={vista?.mensaje}
        enlace={vista ? enlaceWhatsApp(emprendedor.whatsapp, vista.mensaje) : undefined}
      />
    </section>
  )
}
