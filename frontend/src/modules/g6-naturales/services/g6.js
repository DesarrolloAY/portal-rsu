// Servicios HTTP del módulo G6. Usan el cliente único del núcleo (token de Sanctum incluido).
import { api, ApiError, TOKEN_KEY } from '../../../core/api/client'

const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')

const qs = (params = {}) => {
  const p = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null))
  const s = p.toString()
  return s ? `?${s}` : ''
}

/** Subida de archivos (multipart): el cliente del núcleo solo envía JSON. */
async function subir(ruta, formData) {
  const token = localStorage.getItem(TOKEN_KEY)
  let r
  try {
    r = await fetch(`${BASE}${ruta}`, {
      method: 'POST',
      headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: formData,
    })
  } catch {
    throw new ApiError('No pudimos conectar con el portal. Revisa tu internet.', 0)
  }
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new ApiError((d.errors && Object.values(d.errors)[0]?.[0]) || d.message || 'No se pudo subir la foto.', r.status)
  return d
}

export const g6 = {
  // público
  catalogo: (params) => api(`/g6/catalogo${qs(params)}`),
  producto: (id) => api(`/g6/catalogo/${id}`),
  categorias: () => api('/g6/categorias'),
  especialistas: () => api('/g6/especialistas'),
  faqs: () => api('/core/faqs?bloque=productos-naturales'),

  // panel (requiere sesión de admin del bloque 6)
  admin: {
    resumen: () => api('/g6/admin/resumen'),
    lista: (params) => api(`/g6/admin/items${qs(params)}`),
    ver: (id) => api(`/g6/admin/items/${id}`),
    crear: (body) => api('/g6/admin/items', { method: 'POST', body }),
    editar: (id, body) => api(`/g6/admin/items/${id}`, { method: 'PUT', body }),
    borrar: (id) => api(`/g6/admin/items/${id}`, { method: 'DELETE' }),
    revisar: (id, body) => api(`/g6/admin/items/${id}/revision`, { method: 'PATCH', body }),
    disponibilidad: (id, body) => api(`/g6/admin/items/${id}/disponibilidad`, { method: 'PATCH', body }),
    subirFoto: (id, archivo, alt) => {
      const f = new FormData()
      f.append('imagen', archivo)
      if (alt) f.append('texto_alternativo', alt)
      return subir(`/g6/admin/items/${id}/imagenes`, f)
    },
    fotoPrincipal: (idImagen) => api(`/g6/admin/imagenes/${idImagen}/principal`, { method: 'PATCH' }),
    borrarFoto: (idImagen) => api(`/g6/admin/imagenes/${idImagen}`, { method: 'DELETE' }),
    emprendedores: () => api('/g6/admin/emprendedores'),
    ingredientes: () => api('/g6/admin/ingredientes'),
  },
}
