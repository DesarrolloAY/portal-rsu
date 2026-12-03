import { useState } from 'react'
import { Filtros, Vacio } from './comunes'
import { enlaceWhatsApp, fechaLarga, g5, haceCuanto, hora12, soles } from '../lib'

const ESTADO = {
  pendiente: 'Por responder',
  confirmada: 'Aceptada',
  rechazada: 'Rechazada',
  completada: 'Atendida',
  cancelada: 'Cancelada',
}
const FILTROS = {
  pendiente: (s) => s.estado_solicitud === 'pendiente',
  confirmada: (s) => s.estado_solicitud === 'confirmada',
  historial: (s) => !['pendiente', 'confirmada'].includes(s.estado_solicitud),
}

function mensaje(s) {
  const nombre = s.cliente_nombre.split(' ')[0]
  const reserva = s.tipo_operacion === 'reserva_quinta'
  if (s.estado_solicitud === 'confirmada') return reserva ? `Hola ${nombre}, su reserva está confirmada. Le esperamos.` : `Hola ${nombre}, su pedido está confirmado. Coordinemos la entrega.`
  if (s.estado_solicitud === 'completada') return `Hola ${nombre}, gracias por su preferencia. Esperamos verle pronto.`
  if (s.estado_solicitud === 'pendiente') return `Hola ${nombre}, recibimos su solicitud. `
  return `Hola ${nombre}, lamentablemente no podremos atender su solicitud esta vez.`
}

function Tarjeta({ s, datos, setDatos, base, esAdmin, avisar }) {
  const [confirmar, setConfirmar] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const detalles = datos.solicitud_detalles.filter((d) => d.id_solicitud === s.id_solicitud)
  const titulo = (id) => datos.catalogo.find((c) => c.id_catalogo === id)?.titulo ?? 'Producto retirado'
  const emp = datos.emprendedores.find((e) => e.id_emprendedor === s.id_emprendedor)
  const esReserva = s.tipo_operacion === 'reserva_quinta'

  async function cambiar(nuevo) {
    setOcupado(true)
    try {
      const r = await g5(`${base}/solicitudes/${s.id_solicitud}`, { method: 'PATCH', body: { estado_solicitud: nuevo } })
      setDatos((d) => ({
        ...d,
        solicitudes: d.solicitudes.map((x) => (x.id_solicitud === s.id_solicitud ? r.solicitud : x)),
        catalogo: d.catalogo.map((c) => r.catalogo.find((n) => n.id_catalogo === c.id_catalogo) ?? c),
      }))
      avisar(`Solicitud de ${s.cliente_nombre}: ${ESTADO[nuevo].toLowerCase()}`)
    } catch (e) {
      avisar(e.message, true)
    } finally {
      setOcupado(false)
      setConfirmar(false)
    }
  }

  return (
    <li className={`g5-tarjeta flex flex-col p-5 ${s.estado_solicitud === 'pendiente' ? '!border-[var(--color-maiz-500)]' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="g5-tinta-2 text-sm font-semibold">
            {esReserva ? 'Reserva' : 'Pedido'} N.° {s.id_solicitud} · recibida {haceCuanto(s.created_at)}
            {esAdmin && emp && ` · ${emp.nombre_emprendimiento}`}
          </p>
          <p className="mt-1 text-xl font-bold">{s.cliente_nombre}</p>
          <a href={`tel:+51${s.cliente_telefono}`} className="g5-tinta-2 text-lg tabular-nums hover:underline">+51 {s.cliente_telefono}</a>
        </div>
        <span className="shrink-0 pt-1 font-bold">{ESTADO[s.estado_solicitud]}</span>
      </div>

      {s.fecha_reserva && (
        <p className="mt-3 border-y border-[var(--g5-linea)] py-2 text-lg first-letter:uppercase">
          {fechaLarga(s.fecha_reserva)}{s.hora_llegada && `, ${hora12(s.hora_llegada)}`}
          {s.cantidad_personas ? ` · ${s.cantidad_personas} personas` : ''}
        </p>
      )}
      <ul className="mt-3 space-y-1">
        {detalles.map((d) => (
          <li key={d.id_detalle} className="flex justify-between gap-3">
            <span><span className="g5-tinta-2 tabular-nums">{d.cantidad} ×</span> {titulo(d.id_catalogo)}</span>
            <span className="g5-tinta-2 tabular-nums">{soles(d.cantidad * d.precio_unitario_historico)}</span>
          </li>
        ))}
      </ul>
      {s.notas_especiales && <p className="mt-3 rounded-xl bg-[var(--color-crema)] px-4 py-2"><b>Nota:</b> {s.notas_especiales}</p>}
      <p className="mt-3 flex justify-between border-t border-[var(--g5-linea)] pt-3 text-lg font-bold">
        <span>Total estimado</span><span className="tabular-nums">{soles(s.monto_total_estimado)}</span>
      </p>

      <div className="mt-auto grid gap-3 pt-4">
        {s.estado_solicitud === 'pendiente' && (
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className="g5-boton g5-peligro" disabled={ocupado} onClick={() => cambiar('rechazada')}>Rechazar</button>
            <button type="button" className="g5-boton" disabled={ocupado} onClick={() => cambiar('confirmada')}>Aceptar</button>
          </div>
        )}
        {s.estado_solicitud === 'confirmada' && (
          <button type="button" className="g5-boton" disabled={ocupado} onClick={() => cambiar('completada')}>Ya la atendí</button>
        )}
        <a className="g5-boton g5-whatsapp" href={enlaceWhatsApp(s.cliente_telefono, mensaje(s))} target="_blank" rel="noopener noreferrer">
          Escribir por WhatsApp
        </a>
        {s.estado_solicitud === 'confirmada' &&
          (confirmar ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fbe9e7] px-4 py-2">
              <span className="font-semibold">¿Cancelar {esReserva ? 'la reserva' : 'el pedido'}?</span>
              <span className="flex gap-2">
                <button type="button" className="g5-boton-sec !min-h-9" onClick={() => setConfirmar(false)}>No</button>
                <button type="button" className="g5-boton g5-peligro !min-h-9" disabled={ocupado} onClick={() => cambiar('cancelada')}>Sí, cancelar</button>
              </span>
            </div>
          ) : (
            <button type="button" className="g5-tinta-2 min-h-11 font-semibold hover:underline" onClick={() => setConfirmar(true)}>
              Cancelar {esReserva ? 'reserva' : 'pedido'}
            </button>
          ))}
      </div>
    </li>
  )
}

export default function PanelSolicitudes(props) {
  const { datos, filtro, alCambiarFiltro } = props
  const cuenta = (id) => datos.solicitudes.filter(FILTROS[id]).length
  const lista = datos.solicitudes.filter(FILTROS[filtro])
  if (filtro === 'confirmada') lista.sort((a, b) => `${a.fecha_reserva ?? '9999'}${a.hora_llegada ?? ''}`.localeCompare(`${b.fecha_reserva ?? '9999'}${b.hora_llegada ?? ''}`))

  return (
    <>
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
          {lista.map((s) => <Tarjeta key={s.id_solicitud} s={s} {...props} />)}
        </ul>
      ) : (
        <Vacio texto={{ pendiente: 'No hay solicitudes por responder.', confirmada: 'No hay solicitudes aceptadas por atender.', historial: 'Aquí quedan las atendidas, rechazadas y canceladas.' }[filtro]} />
      )}
    </>
  )
}
