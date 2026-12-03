import { urlDe } from './fotos'

// Perfil público de cada emprendedor (tabla `usuarios` del backend).
// `whatsapp` va en formato internacional sin "+" para armar el enlace wa.me.
// IMPORTANTE: los números son de demostración; reemplázalos por los reales.

export const USUARIO_MAMA_BERNA = 1
export const USUARIO_DON_VIDAL = 2

export const EMPRENDEDORES = {
  [USUARIO_MAMA_BERNA]: {
    usuario_id: USUARIO_MAMA_BERNA,
    slug: 'mama-berna',
    nombre: 'Sra. Epifania Tupa',
    nombre_corto: 'Mama Berna',
    negocio: 'Quinta Restaurante Mama Berna',
    tipo_operacion: 'reserva_quinta',
    whatsapp: '51900000001',
    telefono_visible: '+51 900 000 001',
    ubicacion: 'Tipón, Valle Sur de Cusco',
    direccion: 'Carretera a Tipón Km 21, Oropesa, Quispicanchi, Cusco',
    horario: 'Sábados, domingos y feriados, de 11:30 AM a 5:30 PM',
    hora_apertura: '11:30',
    hora_cierre: '17:30',
    coordenadas: { lat: -13.5717, lon: -71.7836 },
    imagen_portada: urlDe('tipon', 1920),
    imagen_retrato: urlDe('fogon', 1280),
  },
  [USUARIO_DON_VIDAL]: {
    usuario_id: USUARIO_DON_VIDAL,
    slug: 'don-vidal',
    nombre: 'Don Vidal Uturunco',
    nombre_corto: 'Don Vidal',
    negocio: 'Sabiduría Andina',
    tipo_operacion: 'pedido_productos',
    whatsapp: '51900000002',
    telefono_visible: '+51 900 000 002',
    ubicacion: 'Comunidad Campesina de San Jerónimo, Cusco',
    direccion: 'Taller Comunal, Pasaje Machu Picchu, San Jerónimo, Cusco',
    horario: 'Entregas de lunes a sábado, de 9:00 AM a 6:00 PM',
    puntos_entrega: [
      'Plaza San Francisco',
      'Mercado de San Pedro',
      'Plaza de Armas de San Jerónimo',
      'Plazoleta de San Blas',
    ],
    imagen_portada: urlDe('munaSilvestre', 1920),
    imagen_retrato: urlDe('valleSur', 1280),
  },
}

export const emprendedorPorSlug = (slug) =>
  Object.values(EMPRENDEDORES).find((e) => e.slug === slug)
