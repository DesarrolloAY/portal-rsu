import { ArrowRight } from '../../vendor/iconos'
import { hora12, hoySQL, soles } from '../../lib/format'
import { disponible } from '../../store/ExperienciasContext'
import { quedanPocas } from './Catalogo'
import { plural } from './comunes'

const mismoMes = (fecha) => {
  if (!fecha) return false
  const d = new Date(fecha)
  const hoy = new Date()
  return d.getFullYear() === hoy.getFullYear() && d.getMonth() === hoy.getMonth()
}

const aFecha = (sql) => new Date(`${sql}T12:00:00`)

function Enlace({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="enlace-dibujado inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-semibold text-carbon"
    >
      {children} <ArrowRight className="size-4" strokeWidth={2.25} aria-hidden="true" />
    </button>
  )
}

/** Lo primero que ve el emprendedor: qué tiene que hacer hoy y qué viene. */
export default function Inicio({ emprendedor, solicitudes, consultas, items, irA }) {
  const pendientes = solicitudes.filter((s) => s.estado_solicitud === 'pendiente')
  const dudas = consultas.filter((c) => c.estado_atencion === 'no_leido')
  const agotados = items.filter((i) => !disponible(i) && i.estado_publicacion === 'publicado')
  const pocas = items.filter(quedanPocas)
  const esReservas = emprendedor.tipo_operacion !== 'pedido_productos'

  const tareas = [
    pendientes.length > 0 && {
      texto: `${plural(pendientes.length, 'solicitud espera', 'solicitudes esperan')} tu respuesta`,
      accion: ['Responder', () => irA('solicitudes', 'pendiente')],
    },
    dudas.length > 0 && {
      texto: `${plural(dudas.length, 'duda', 'dudas')} de visitantes sin responder`,
      accion: ['Ver dudas', () => irA('dudas')],
    },
    pocas.length > 0 && {
      texto:
        pocas.length === 1
          ? `Quedan pocas unidades de ${pocas[0].titulo}`
          : `${pocas.length} productos con pocas unidades`,
      accion: ['Revisar', () => irA('catalogo')],
    },
    agotados.length > 0 && {
      texto: `${plural(agotados.length, 'producto aparece', 'productos aparecen')} como agotado en tu página`,
      accion: ['Revisar', () => irA('catalogo')],
    },
  ].filter(Boolean)

  const hoy = hoySQL()
  const proximas = solicitudes
    .filter((s) => s.estado_solicitud === 'confirmada' && (!s.fecha_reserva || s.fecha_reserva >= hoy))
    .sort((a, b) =>
      `${a.fecha_reserva ?? '9999'}${a.hora_llegada ?? ''}`.localeCompare(
        `${b.fecha_reserva ?? '9999'}${b.hora_llegada ?? ''}`,
      ),
    )
    .slice(0, 5)

  const delMes = solicitudes.filter((s) => mismoMes(s.created_at))
  const aceptadasMes = delMes.filter((s) => ['confirmada', 'completada'].includes(s.estado_solicitud))
  const montoMes = aceptadasMes.reduce((t, s) => t + Number(s.monto_total_estimado || 0), 0)
  const nombreMes = new Date().toLocaleDateString('es-PE', { month: 'long' }).toLowerCase()

  return (
    <>
      <div className="mb-8">
        <h1 className="text-[clamp(2.5rem,6vw,4rem)] text-acento">Hola, {emprendedor.nombre_corto}</h1>
        <p className="mt-2 max-w-2xl text-lg text-tinta-2">
          {!delMes.length
            ? `Todavía no recibes solicitudes en ${nombreMes}.`
            : aceptadasMes.length
              ? `En ${nombreMes} recibiste ${plural(delMes.length, 'solicitud', 'solicitudes')} y aceptaste ${aceptadasMes.length}, por ${soles(montoMes)} en total.`
              : `En ${nombreMes} recibiste ${plural(delMes.length, 'solicitud', 'solicitudes')}. Todavía no aceptas ninguna.`}
        </p>
      </div>

      <section
        aria-labelledby="por-atender"
        className={`rounded-[1.75rem] p-6 sm:p-8 ${tareas.length ? 'bg-maiz' : 'bg-crema'}`}
      >
        <h2 id="por-atender" className="text-[clamp(1.75rem,3.5vw,2.25rem)] text-carbon">
          {tareas.length ? 'Por atender' : 'Todo al día'}
        </h2>
        {tareas.length ? (
          <ul className="mt-4 divide-y divide-carbon/15">
            {tareas.map((t) => (
              <li
                key={t.texto}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3.5"
              >
                <span className="text-lg text-carbon">{t.texto}</span>
                <Enlace onClick={t.accion[1]}>{t.accion[0]}</Enlace>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-lg text-tinta-2">
            No hay solicitudes ni dudas esperando. Las nuevas te llegan aquí y a tu correo.
          </p>
        )}
      </section>

      <section aria-labelledby="proximas" className="mt-12">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="proximas" className="text-[1.75rem] text-carbon">
            {esReservas ? 'Próximas reservas' : 'Pedidos por entregar'}
          </h2>
          {proximas.length > 0 && (
            <Enlace onClick={() => irA('solicitudes', 'confirmada')}>Ver todas las aceptadas</Enlace>
          )}
        </div>
        {proximas.length ? (
          <ul className="divide-y divide-linea overflow-hidden rounded-[1.25rem] border border-linea bg-hoja">
            {proximas.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => irA('solicitudes', 'confirmada')}
                  className="flex w-full cursor-pointer items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-crema/60"
                >
                  {s.fecha_reserva ? (
                    <span className="grid w-14 shrink-0 place-items-center rounded-xl bg-crema py-1.5 leading-none">
                      <span className="font-serif text-[1.75rem] text-acento tabular-nums">
                        {aFecha(s.fecha_reserva).getDate()}
                      </span>
                      <span className="mt-1 text-xs font-semibold text-tinta-2">
                        {aFecha(s.fecha_reserva)
                          .toLocaleDateString('es-PE', { month: 'short' })
                          .replace('.', '')}
                      </span>
                    </span>
                  ) : (
                    <span className="grid w-14 shrink-0 place-items-center rounded-xl bg-crema py-3 text-xs font-semibold text-tinta-2">
                      Pedido
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-lg font-semibold">{s.cliente_nombre}</span>
                    <span className="block text-[0.9375rem] text-tinta-2">
                      {s.fecha_reserva
                        ? [
                            aFecha(s.fecha_reserva).toLocaleDateString('es-PE', { weekday: 'long' }),
                            s.hora_llegada && hora12(s.hora_llegada),
                            s.cantidad_personas && plural(s.cantidad_personas, 'persona', 'personas'),
                          ]
                            .filter(Boolean)
                            .join(', ')
                        : `Celular +51 ${s.cliente_telefono}`}
                    </span>
                  </span>
                  <span className="shrink-0 text-lg font-semibold tabular-nums">
                    {soles(s.monto_total_estimado)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-[1.25rem] border border-dashed border-linea-fuerte p-6 text-lg text-tinta-2">
            {esReservas
              ? 'No tienes reservas aceptadas para los próximos días.'
              : 'No tienes pedidos aceptados por entregar.'}
          </p>
        )}
      </section>
    </>
  )
}
