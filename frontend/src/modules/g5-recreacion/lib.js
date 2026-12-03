import { api, ApiError, TOKEN_KEY } from '../../core/api/client'

// ---------- API del módulo (/api/g5/...) ----------
export const g5 = (ruta, opciones) => api(`/g5${ruta}`, opciones)

/**
 * El cliente del núcleo solo envía JSON. Para subir fotos se usa este fetch propio con
 * FormData y el mismo token de Sanctum que guarda el portal.
 */
export async function subirFoto(base, idCatalogo, archivo, textoAlternativo) {
  const url = `${(import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')}/g5${base}/items/${idCatalogo}/foto`
  const cuerpo = new FormData()
  cuerpo.append('foto', archivo)
  cuerpo.append('texto_alternativo', textoAlternativo)
  const headers = { Accept: 'application/json' }
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) headers.Authorization = `Bearer ${token}`
  const r = await fetch(url, { method: 'POST', headers, body: cuerpo })
  const datos = await r.json().catch(() => ({}))
  if (!r.ok) {
    const primero = datos.errors && Object.values(datos.errors)[0]?.[0]
    throw new ApiError(primero || datos.message || 'No se pudo subir la foto.', r.status, datos.errors)
  }
  return datos
}

// ---------- Datos que la tabla `emprendedores` del núcleo no tiene ----------
// Se indexan por `codigo` (G5-E01, G5-E02). Los teléfonos de la base son de demostración.
export const PERFIL = {
  'G5-E01': {
    corto: 'Mama Berna',
    tipo_operacion: 'reserva_quinta',
    ubicacion: 'Tipón, Valle Sur de Cusco',
    direccion: 'Carretera a Tipón Km 21, Oropesa, Quispicanchi, Cusco',
    horario: 'Sábados, domingos y feriados, de 11:30 AM a 5:30 PM',
    apertura: '11:30',
    cierre: '17:30',
    mapa: 'https://www.openstreetmap.org/?mlat=-13.5717&mlon=-71.7836#map=15/-13.5717/-71.7836',
  },
  'G5-E02': {
    corto: 'Don Vidal',
    tipo_operacion: 'pedido_productos',
    ubicacion: 'Comunidad Campesina de San Jerónimo, Cusco',
    direccion: 'Taller Comunal, Pasaje Machu Picchu, San Jerónimo, Cusco',
    horario: 'Entregas de lunes a sábado, de 9:00 AM a 6:00 PM',
    puntos_entrega: ['Plaza San Francisco', 'Mercado de San Pedro', 'Plaza de Armas de San Jerónimo', 'Plazoleta de San Blas'],
  },
}

export const perfilDe = (emprendedor) => ({
  corto: emprendedor?.nombre_publico,
  tipo_operacion: 'reserva_quinta',
  ...PERFIL[emprendedor?.codigo],
})

export const TIPOS = {
  plato_tipico: 'Plato típico',
  espacio_recreacional: 'Espacio',
  hierba_medicinal: 'Hierba medicinal',
  artesania: 'Artesanía',
}
export const TIPOS_RESERVA = ['plato_tipico', 'espacio_recreacional']

// ---------- Reglas de disponibilidad (mismas que el backend) ----------
export const TOPE_SIN_STOCK = 40
export const tope = (i) => (i.controla_stock ? Number(i.stock_disponible ?? 0) : TOPE_SIN_STOCK)
export const disponible = (i) => Boolean(i.en_stock) && tope(i) > 0
export const quedanPocas = (i) => i.controla_stock && disponible(i) && tope(i) <= 3
export const portada = (i) => i.galerias?.find((g) => g.es_portada) ?? i.galerias?.[0]

// ---------- Formato ----------
const pad = (n) => String(n).padStart(2, '0')
export const soles = (monto) => `S/ ${Number(monto || 0).toFixed(2)}`
export const aFechaSQL = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const hoySQL = () => aFechaSQL(new Date())
const aDate = (fecha, hora = '12:00') => new Date(`${fecha}T${hora.slice(0, 5)}:00`)
export const fechaLarga = (fecha) =>
  fecha ? aDate(fecha).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }) : ''
export const hora12 = (hora) => {
  if (!hora) return ''
  const [h, m] = hora.split(':').map(Number)
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
}
export const horasHasta = (fecha, hora) => (aDate(fecha, hora || '12:00').getTime() - Date.now()) / 36e5
export const soloDigitos = (v, max = 9) => v.replace(/\D/g, '').slice(0, max)
export const celularValido = (t) => /^9\d{8}$/.test(t)
export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`
export const haceCuanto = (fecha) => {
  if (!fecha) return ''
  const min = Math.round((Date.now() - new Date(fecha).getTime()) / 6e4)
  if (min < 1) return 'hace un momento'
  if (min < 60) return `hace ${plural(min, 'minuto', 'minutos')}`
  const h = Math.round(min / 60)
  if (h < 24) return `hace ${plural(h, 'hora', 'horas')}`
  return `hace ${plural(Math.round(h / 24), 'día', 'días')}`
}

// ---------- WhatsApp ----------
export const enlaceWhatsApp = (numero, texto) => `https://wa.me/51${String(numero).replace(/\D/g, '').slice(-9)}?text=${encodeURIComponent(texto)}`

export function mensajeSolicitud({ solicitud, lineas, emprendedor }) {
  const p = perfilDe(emprendedor)
  const productos = lineas
    .filter(({ item }) => item.tipo_item !== 'espacio_recreacional')
    .map(({ item, cantidad }) => `• ${cantidad} × ${item.titulo} — ${soles(cantidad * item.precio_referencial)}`)
  const espacio = lineas.find(({ item }) => item.tipo_item === 'espacio_recreacional')?.item
  const reserva = solicitud.tipo_operacion === 'reserva_quinta'

  return [
    `Hola ${p.corto}, ${reserva ? 'quisiera reservar en la quinta 🌿' : 'quisiera coordinar este pedido 🌱'}`,
    `(Solicitud N.° ${solicitud.id_solicitud} en Experiencias Vivas Cusco)`,
    '',
    reserva && `Fecha: ${fechaLarga(solicitud.fecha_reserva)}`,
    reserva && solicitud.hora_llegada && `Hora: ${hora12(solicitud.hora_llegada)}`,
    reserva && solicitud.cantidad_personas && `Personas: ${solicitud.cantidad_personas}`,
    espacio && `Espacio: ${espacio.titulo}`,
    ...productos,
    `Total estimado: ${soles(solicitud.monto_total_estimado)}`,
    solicitud.notas_especiales && `Notas: ${solicitud.notas_especiales}`,
    '',
    `A nombre de: ${solicitud.cliente_nombre}`,
    `Celular: +51 ${solicitud.cliente_telefono}`,
  ]
    .filter((l) => l !== false && l !== null && l !== undefined)
    .join('\n')
}
