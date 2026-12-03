import { useState } from 'react'
import { apiAdmin } from '../../lib/api'
import { fechaLarga, hora12, soles } from '../../lib/format'
import { Cargando, ESTADO_SOLICITUD, Selector, Tabla, td, th, Titulo, useDatos } from './comunes'

const recibida = (iso) =>
  new Date(iso).toLocaleString('es-PE', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })

/** Todas las reservas y pedidos de la plataforma. Solo lectura: responde cada emprendedor. */
export default function SolicitudesAdmin({ nombres, alFallar }) {
  const [filtros, setFiltros] = useState({ estado: '', emprendedor: '' })
  const [datos] = useDatos(() => apiAdmin.solicitudes(filtros), alFallar, [
    filtros.estado,
    filtros.emprendedor,
  ])
  const solicitudes = datos?.solicitudes ?? []

  return (
    <>
      <Titulo bajada="Reservas y pedidos de todos los emprendedores. Cada uno las acepta o rechaza desde su propio panel.">
        Solicitudes
      </Titulo>

      <div className="mb-5 flex flex-wrap items-end gap-4">
        <Selector
          etiqueta="Estado"
          valor={filtros.estado}
          alCambiar={(estado) => setFiltros((f) => ({ ...f, estado }))}
          opciones={[['', 'Todos'], ...Object.entries(ESTADO_SOLICITUD).map(([v, e]) => [v, e.texto])]}
        />
        <Selector
          etiqueta="Emprendedor"
          valor={filtros.emprendedor}
          alCambiar={(emprendedor) => setFiltros((f) => ({ ...f, emprendedor }))}
          opciones={[['', 'Todos'], ...Object.entries(nombres)]}
        />
        {datos && (
          <p className="ml-auto text-[0.9375rem] text-tinta-2 tabular-nums">
            {solicitudes.length} {solicitudes.length === 1 ? 'solicitud' : 'solicitudes'}
          </p>
        )}
      </div>

      {!datos ? (
        <Cargando />
      ) : (
        <Tabla etiqueta="Solicitudes de la plataforma">
          <thead>
            <tr>
              <th className={th}>Recibida</th>
              <th className={th}>Emprendedor</th>
              <th className={th}>Cliente</th>
              <th className={th}>Detalle</th>
              <th className={`${th} text-right`}>Monto</th>
              <th className={th}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {solicitudes.map((s) => {
              const estado = ESTADO_SOLICITUD[s.estado_solicitud] ?? { texto: s.estado_solicitud, clase: '' }
              return (
                <tr key={s.id}>
                  <td className={`${td} whitespace-nowrap tabular-nums`}>{recibida(s.created_at)}</td>
                  <td className={td}>
                    {nombres[s.emprendedor_usuario_id] ?? `#${s.emprendedor_usuario_id}`}
                  </td>
                  <td className={td}>
                    <span className="block font-semibold">{s.cliente_nombre}</span>
                    <span className="text-sm text-tinta-2 tabular-nums">+51 {s.cliente_telefono}</span>
                  </td>
                  <td className={td}>
                    {s.tipo_operacion === 'reserva_quinta' && s.fecha_reserva && (
                      <span className="block text-sm text-tinta-2 first-letter:uppercase">
                        {fechaLarga(s.fecha_reserva)}
                        {s.hora_llegada && `, ${hora12(s.hora_llegada)}`}
                        {s.cantidad_personas ? `, ${s.cantidad_personas} personas` : ', para recoger'}
                      </span>
                    )}
                    <ul className="mt-0.5">
                      {s.detalles.map((d) => (
                        <li key={d.id}>
                          {d.cantidad} × {d.catalogo?.titulo ?? `ítem ${d.catalogo_id}`}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className={`${td} text-right tabular-nums`}>{soles(s.monto_total_estimado)}</td>
                  <td className={td}>
                    <span
                      className={`inline-flex items-center gap-2 font-semibold whitespace-nowrap before:size-2 before:rounded-full before:bg-current ${estado.clase}`}
                    >
                      {estado.texto}
                    </span>
                  </td>
                </tr>
              )
            })}
            {!solicitudes.length && (
              <tr>
                <td colSpan={6} className={`${td} py-10 text-center text-tinta-2`}>
                  No hay solicitudes con estos filtros.
                </td>
              </tr>
            )}
          </tbody>
        </Tabla>
      )}
    </>
  )
}
