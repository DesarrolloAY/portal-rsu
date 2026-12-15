import { api, ApiError, TOKEN_KEY } from '../../core/api/client'

// Raíz de la app del módulo dentro del portal.
export const RAIZ = '/artesanias'

const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')

/** Llamada JSON a las rutas del módulo: g1('/catalogo') → GET /api/g1/catalogo */
export const g1 = (ruta, opciones) => api(`/g1${ruta}`, opciones)

/** Envía formularios con fotos (multipart). El cliente del núcleo solo envía JSON. */
export async function g1Archivos(ruta, formData) {
  const headers = { Accept: 'application/json' }
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) headers.Authorization = `Bearer ${token}`

  let respuesta
  try {
    respuesta = await fetch(`${BASE}/g1${ruta}`, { method: 'POST', headers, body: formData })
  } catch {
    throw new ApiError('No pudimos conectar con el portal. Revise su internet e inténtelo otra vez.', 0)
  }
  if (respuesta.status === 413) {
    throw new ApiError('Las fotos pesan demasiado para enviarlas juntas. Pruebe subiendo menos fotos a la vez.', 413)
  }
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) {
    const primerError = datos.errors && Object.values(datos.errors)[0]?.[0]
    throw new ApiError(primerError || datos.message || 'Ocurrió un error inesperado.', respuesta.status, datos.errors)
  }
  return datos
}

/** { campo: 'primer mensaje' } a partir de un error 422. */
export const erroresCampos = (error) =>
  Object.fromEntries(Object.entries(error?.errors || {}).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]))

/** ¿El usuario puede administrar Artesanías? (superadmin o admin_modulo del bloque 1) */
export const puedeAdministrar = (user) =>
  Boolean(user) && (user.rol === 'superadmin' || (user.rol === 'admin_modulo' && (user.bloques || []).some((b) => Number(b.id_bloque) === 1)))

export const soles = (monto) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(monto) || 0)

export const fecha = (valor, opciones = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  valor ? new Date(String(valor).replace(' ', 'T')).toLocaleDateString('es-PE', opciones) : ''

export const fechaHora = (valor) =>
  valor ? new Date(String(valor).replace(' ', 'T')).toLocaleString('es-PE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''

export const ESTADOS_PRODUCTO = {
  borrador: { texto: 'Borrador', color: 'gris' },
  publicado: { texto: 'Publicado', color: 'verde' },
  agotado: { texto: 'Agotado', color: 'amarillo' },
  oculto: { texto: 'Oculto', color: 'rojo' },
}

export const ESTADOS_ARTESANO = {
  borrador: { texto: 'Borrador', color: 'gris' },
  en_revision: { texto: 'En revisión', color: 'azul' },
  publicado: { texto: 'Publicado', color: 'verde' },
  despublicado: { texto: 'Oculto', color: 'amarillo' },
  suspendido: { texto: 'Suspendido', color: 'rojo' },
}

export const ESTADOS_PEDIDO = {
  enviado_whatsapp: { texto: 'Enviado por WhatsApp', color: 'azul' },
  confirmado: { texto: 'Confirmado', color: 'amarillo' },
  entregado: { texto: 'Entregado', color: 'verde' },
  cancelado: { texto: 'Cancelado', color: 'rojo' },
}

export const TIPOS_EVENTO = { feria: 'Feria', visita: 'Visita', taller: 'Taller', degustacion: 'Degustación' }
