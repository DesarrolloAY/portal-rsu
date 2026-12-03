import { disponible, hora12, hoySQL, plural, quedanPocas, soles } from '../lib'

function Enlace({ children, onClick }) {
  return (
    <button type="button" onClick={onClick} className="g5-acento shrink-0 cursor-pointer font-bold underline-offset-4 hover:underline">
      {children} →
    </button>
  )
}

/** Admin: una fila por emprendedor. Emprendedor: qué tiene que hacer hoy y qué viene. */
export default function PanelInicio({ datos, esAdmin, resumen, irA }) {
  const { solicitudes, consultas, catalogo } = datos

  if (esAdmin && resumen) {
    const t = resumen.totales
    return (
      <>
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            ['Solicitudes por responder', t.pendientes],
            ['Productos en borrador', t.borradores],
            ['Publicados sin sello RSU', t.sin_rsu],
          ].map(([k, v]) => (
            <div key={k} className="g5-tarjeta p-5">
              <dt className="g5-tinta-2">{k}</dt>
              <dd className="font-display mt-1 text-4xl tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="g5-tarjeta mt-8 overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left">
            <thead className="g5-tinta-2 border-b border-[var(--g5-linea)]">
              <tr>
                <th className="p-4">Emprendedor</th>
                <th className="p-4">Publicados</th>
                <th className="p-4">Borradores</th>
                <th className="p-4">Por responder</th>
                <th className="p-4">Dudas</th>
                <th className="p-4">Aceptado</th>
              </tr>
            </thead>
            <tbody>
              {resumen.emprendedores.map((e) => (
                <tr key={e.id_emprendedor} className="border-b border-[var(--g5-linea)] last:border-0">
                  <td className="p-4">
                    <span className="font-bold">{e.emprendimiento}</span>
                    <span className="g5-tinta-2 block text-sm">
                      {e.codigo} · {e.nombre}{!e.tiene_cuenta && ' · sin cuenta de panel'}
                    </span>
                  </td>
                  <td className="p-4 tabular-nums">{e.publicados}{e.sin_rsu > 0 && <span className="g5-tinta-2 text-sm"> ({e.sin_rsu} sin RSU)</span>}</td>
                  <td className="p-4 tabular-nums">{e.borradores}</td>
                  <td className="p-4 tabular-nums">{e.pendientes}</td>
                  <td className="p-4 tabular-nums">{e.dudas_sin_responder}</td>
                  <td className="p-4 tabular-nums">{soles(e.monto_aceptado)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="g5-tinta-2 mt-4">
          Las cuentas de los emprendedores las crea el Grupo 7 en el núcleo y se vinculan en la tabla emprendedores (user_id).
        </p>
      </>
    )
  }

  const pendientes = solicitudes.filter((s) => s.estado_solicitud === 'pendiente')
  const dudas = consultas.filter((c) => c.estado_atencion === 'no_leido')
  const agotados = catalogo.filter((i) => !disponible(i) && i.estado_publicacion === 'publicado')
  const pocas = catalogo.filter(quedanPocas)
  const tareas = [
    pendientes.length > 0 && [`${plural(pendientes.length, 'solicitud espera', 'solicitudes esperan')} tu respuesta`, 'Responder', () => irA('solicitudes', 'pendiente')],
    dudas.length > 0 && [`${plural(dudas.length, 'duda', 'dudas')} de visitantes sin responder`, 'Ver dudas', () => irA('dudas')],
    pocas.length > 0 && [pocas.length === 1 ? `Quedan pocas unidades de ${pocas[0].titulo}` : `${pocas.length} productos con pocas unidades`, 'Revisar', () => irA('catalogo')],
    agotados.length > 0 && [`${plural(agotados.length, 'producto aparece', 'productos aparecen')} como agotado`, 'Revisar', () => irA('catalogo')],
  ].filter(Boolean)

  const hoy = hoySQL()
  const proximas = solicitudes
    .filter((s) => s.estado_solicitud === 'confirmada' && (!s.fecha_reserva || s.fecha_reserva >= hoy))
    .sort((a, b) => `${a.fecha_reserva ?? '9999'}${a.hora_llegada ?? ''}`.localeCompare(`${b.fecha_reserva ?? '9999'}${b.hora_llegada ?? ''}`))
    .slice(0, 5)

  return (
    <>
      <section className={`rounded-[1.5rem] p-6 sm:p-8 ${tareas.length ? 'bg-[var(--color-maiz-300)]' : 'bg-white border border-[var(--g5-linea)]'}`}>
        <h2 className="font-display text-3xl">{tareas.length ? 'Por atender' : 'Todo al día'}</h2>
        {tareas.length ? (
          <ul className="mt-3 divide-y divide-black/10">
            {tareas.map(([texto, accion, ir]) => (
              <li key={texto} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 text-lg">
                <span>{texto}</span>
                <Enlace onClick={ir}>{accion}</Enlace>
              </li>
            ))}
          </ul>
        ) : (
          <p className="g5-tinta-2 mt-2 text-lg">No hay solicitudes ni dudas esperando. Las nuevas aparecen aquí solas.</p>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-display mb-4 text-2xl">Próximas atenciones</h2>
        {proximas.length ? (
          <ul className="g5-tarjeta divide-y divide-[var(--g5-linea)]">
            {proximas.map((s) => (
              <li key={s.id_solicitud} className="flex items-center justify-between gap-4 px-5 py-4">
                <span>
                  <span className="block text-lg font-bold">{s.cliente_nombre}</span>
                  <span className="g5-tinta-2">
                    {s.fecha_reserva
                      ? [new Date(`${s.fecha_reserva}T12:00`).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }), hora12(s.hora_llegada), s.cantidad_personas && plural(s.cantidad_personas, 'persona', 'personas')].filter(Boolean).join(', ')
                      : `Pedido · +51 ${s.cliente_telefono}`}
                  </span>
                </span>
                <span className="text-lg font-bold tabular-nums">{soles(s.monto_total_estimado)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="g5-tinta-2 rounded-2xl border-2 border-dashed border-[var(--g5-linea)] p-6 text-lg">No tienes solicitudes aceptadas por atender.</p>
        )}
      </section>
    </>
  )
}
