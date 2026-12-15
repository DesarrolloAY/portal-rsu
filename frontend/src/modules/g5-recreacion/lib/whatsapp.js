import { fechaLarga, hora12, soles } from './format'

export const enlaceWhatsApp = (numero, texto) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`

const lineasDetalle = (detalles, catalogo) =>
  detalles
    .map((d) => {
      const item = catalogo.find((c) => c.id === d.catalogo_id)
      if (!item || item.tipo_item === 'espacio_recreacional') return null
      return `• ${d.cantidad} × ${item.titulo} — ${soles(d.cantidad * d.precio_unitario_historico)}`
    })
    .filter(Boolean)

/** Mensaje de reserva para la quinta (turismo_solicitudes.tipo_operacion = 'reserva_quinta'). */
export const mensajeReserva = ({ solicitud, detalles, catalogo, emprendedor, avisos = [] }) => {
  const espacio = detalles
    .map((d) => catalogo.find((c) => c.id === d.catalogo_id))
    .find((c) => c?.tipo_item === 'espacio_recreacional')
  const platos = lineasDetalle(detalles, catalogo)

  const saludo = !espacio
    ? 'quisiera encargar estos platos para recoger en la quinta 🌿'
    : platos.length
      ? 'quisiera reservar una mesa y adelantar estos platos 🌿'
      : 'quisiera reservar una mesa en la quinta 🌿'

  return [
    `Hola ${emprendedor.nombre_corto}, ${saludo}`,
    '',
    espacio ? '*Datos de la visita*' : '*Datos del recojo*',
    `Fecha: ${fechaLarga(solicitud.fecha_reserva)}`,
    `${espacio ? 'Hora de llegada' : 'Hora de recojo'}: ${hora12(solicitud.hora_llegada)}`,
    espacio && `Personas: ${solicitud.cantidad_personas}`,
    espacio && `Espacio: ${espacio.titulo}`,
    '',
    platos.length ? '*Platos para hornear a tiempo*' : null,
    ...platos,
    platos.length ? `Total estimado de platos: ${soles(solicitud.monto_total_estimado)}` : null,
    platos.length ? '' : null,
    solicitud.notas_especiales && `*Notas:* ${solicitud.notas_especiales}`,
    avisos.length ? `*Por confirmar:* ${avisos.join(' ')}` : null,
    '',
    `A nombre de: ${solicitud.cliente_nombre}`,
    `Celular: +51 ${solicitud.cliente_telefono}`,
  ]
    .filter((linea) => linea !== null && linea !== undefined && linea !== false)
    .join('\n')
}

/** Mensaje de pedido de productos (tipo_operacion = 'pedido_productos'). */
export const mensajePedido = ({ solicitud, detalles, catalogo, emprendedor }) =>
  [
    `Hola ${emprendedor.nombre_corto}, quisiera coordinar este pedido 🌱`,
    '',
    '*Mi pedido*',
    ...lineasDetalle(detalles, catalogo),
    `Total a pagar contra entrega: ${soles(solicitud.monto_total_estimado)}`,
    '',
    `*Entrega:* ${solicitud.notas_especiales}`,
    '',
    `A nombre de: ${solicitud.cliente_nombre}`,
    `Celular: +51 ${solicitud.cliente_telefono}`,
  ].join('\n')

export const mensajeConsulta = ({ consulta, emprendedor }) =>
  [
    `Hola ${emprendedor.nombre_corto}, tengo una consulta:`,
    '',
    consulta.mensaje_consulta,
    '',
    `— ${consulta.remitente_nombre} (+51 ${consulta.remitente_telefono})`,
  ].join('\n')
