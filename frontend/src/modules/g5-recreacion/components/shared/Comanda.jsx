import { fechaLarga, hora12, soles } from '../../lib/format'

/**
 * Momento de Mama Berna: la comanda de papel de la quinta, con borde arrancado.
 * Se usa viva en la reserva y en el pedido, y como muestra en las portadas.
 * La sombra va en el contenedor (drop-shadow) porque la máscara del papel recorta box-shadow.
 */
export default function Comanda({ titulo, encabezado, datos = [], children, pie, className = '' }) {
  return (
    <div className={`text-left drop-shadow-[0_14px_22px_rgb(31_27_22/0.16)] ${className}`}>
      <div className="borde-dentado rounded-t-[6px] bg-papel px-5 pt-5 pb-9 text-carbon ring-1 ring-linea ring-inset sm:px-6">
        <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-linea-fuerte pb-3">
          <p className="font-serif text-[1.375rem] leading-tight">{titulo}</p>
          {encabezado && <p className="shrink-0 text-sm text-tinta-3">{encabezado}</p>}
        </div>
        {datos.length > 0 && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 border-b border-dashed border-linea-fuerte py-3 text-[0.9375rem]">
            {datos.map(([termino, valor]) => (
              <div key={termino} className="col-span-2 grid grid-cols-subgrid">
                <dt className="text-tinta-3">{termino}</dt>
                <dd className="first-letter:uppercase">{valor}</dd>
              </div>
            ))}
          </dl>
        )}
        {children}
        {pie}
      </div>
    </div>
  )
}

/** Fila de total al pie de la comanda. */
export function TotalComanda({ etiqueta, children }) {
  return (
    <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-carbon/70 pt-3">
      <span className="text-[0.9375rem] font-medium">{etiqueta}</span>
      <span className="text-2xl font-medium tabular-nums">{children}</span>
    </div>
  )
}

/** Comanda de muestra armada con una fila real de `turismo_solicitudes` y sus detalles. */
export function ComandaDeSolicitud({ solicitud, detalles, catalogo, titulo, className }) {
  const items = detalles
    .filter((d) => d.solicitud_id === solicitud.id)
    .map((d) => ({ ...d, item: catalogo.find((c) => c.id === d.catalogo_id) }))
  const espacio = items.find((d) => d.item?.tipo_item === 'espacio_recreacional')
  const platos = items.filter((d) => d.item && d !== espacio)

  return (
    <Comanda
      titulo={titulo}
      encabezado={solicitud.cantidad_personas ? `Mesa para ${solicitud.cantidad_personas}` : 'Para recoger'}
      className={className}
      datos={[
        ['Día', fechaLarga(solicitud.fecha_reserva).replace(/ de \d{4}$/, '')],
        [solicitud.cantidad_personas ? 'Llegan' : 'Recogen', hora12(solicitud.hora_llegada)],
        ['A nombre de', solicitud.cliente_nombre],
        ...(espacio ? [['Espacio', espacio.item.titulo]] : []),
      ]}
      pie={<TotalComanda etiqueta="Total estimado">{soles(solicitud.monto_total_estimado)}</TotalComanda>}
    >
      <ul className="space-y-1.5 py-3 text-[0.9375rem]">
        {platos.map((d) => (
          <li key={d.id} className="flex items-baseline gap-2">
            <span className="w-6 shrink-0 text-tinta-3 tabular-nums">{d.cantidad}</span>
            <span className="min-w-0 flex-1">{d.item.titulo}</span>
            <span className="shrink-0 tabular-nums">{soles(d.cantidad * d.precio_unitario_historico)}</span>
          </li>
        ))}
      </ul>
    </Comanda>
  )
}
