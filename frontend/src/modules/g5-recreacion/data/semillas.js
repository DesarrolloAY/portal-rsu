import { USUARIO_MAMA_BERNA, USUARIO_DON_VIDAL } from './emprendedores'
import { proximoDia } from '../lib/format'

// Registros de demostración para que el panel "Soy Emprendedor" tenga
// algo que aceptar o responder desde el primer momento.

/** Filas de `turismo_solicitudes`. */
export const SOLICITUDES_SEMILLA = [
  {
    id: 1,
    emprendedor_usuario_id: USUARIO_MAMA_BERNA,
    tipo_operacion: 'reserva_quinta',
    cliente_nombre: 'Rosa Quispe Mamani',
    cliente_telefono: '984112233',
    cliente_email: null,
    fecha_reserva: proximoDia(0),
    hora_llegada: '13:00',
    cantidad_personas: 8,
    notas_especiales: 'Celebramos el cumpleaños de la abuela, llevamos torta.',
    monto_total_estimado: 235.0,
    canal_notificacion: 'web_y_whatsapp',
    estado_solicitud: 'pendiente',
  },
  {
    id: 2,
    emprendedor_usuario_id: USUARIO_DON_VIDAL,
    tipo_operacion: 'pedido_productos',
    cliente_nombre: 'Javier Ccori',
    cliente_telefono: '974556677',
    cliente_email: null,
    fecha_reserva: null,
    hora_llegada: null,
    cantidad_personas: null,
    notas_especiales: 'Entrega en Plaza San Francisco, sábado por la mañana.',
    monto_total_estimado: 57.0,
    canal_notificacion: 'web_y_whatsapp',
    estado_solicitud: 'pendiente',
  },
]

/** Filas de `turismo_solicitud_detalles`. */
export const DETALLES_SEMILLA = [
  { id: 1, solicitud_id: 1, catalogo_id: 1, cantidad: 1, precio_unitario_historico: 0, observacion_item: null },
  { id: 2, solicitud_id: 1, catalogo_id: 5, cantidad: 4, precio_unitario_historico: 40, observacion_item: null },
  { id: 3, solicitud_id: 1, catalogo_id: 4, cantidad: 1, precio_unitario_historico: 45, observacion_item: null },
  { id: 4, solicitud_id: 1, catalogo_id: 7, cantidad: 2, precio_unitario_historico: 15, observacion_item: null },
  { id: 5, solicitud_id: 2, catalogo_id: 8, cantidad: 2, precio_unitario_historico: 6, observacion_item: null },
  { id: 6, solicitud_id: 2, catalogo_id: 12, cantidad: 1, precio_unitario_historico: 45, observacion_item: null },
]

/** Filas de `turismo_consultas`. */
export const CONSULTAS_SEMILLA = [
  {
    id: 1,
    emprendedor_usuario_id: USUARIO_DON_VIDAL,
    catalogo_id: null,
    remitente_nombre: 'Andrea Huamán',
    remitente_telefono: '951223344',
    mensaje_consulta: '¿Qué mate me recomienda para una caminata a Humantay con mis papás?',
    respuesta_emprendedor: null,
    estado_atencion: 'no_leido',
  },
]
