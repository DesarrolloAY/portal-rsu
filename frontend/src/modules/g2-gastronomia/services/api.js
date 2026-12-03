// Servicios del módulo G2. Todas las llamadas pasan por el cliente único del núcleo.
import { api } from '../../../core/api/client'

const qs = (params = {}) => {
  const limpio = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined))
  const s = new URLSearchParams(limpio).toString()
  return s ? `?${s}` : ''
}

// ---------- Público ----------
export const g2 = {
  catalogo: (params) => api(`/g2/catalogo${qs(params)}`),
  plato: (id) => api(`/g2/catalogo/${id}`),
  categorias: () => api('/g2/categorias'),
  menus: () => api('/g2/menus'),
  cocineras: () => api('/g2/cocineras'),
  cocinera: (slug) => api(`/g2/cocineras/${encodeURIComponent(slug)}`),
}

// ---------- Panel (admin_g2 / superadmin) ----------
export const g2Admin = {
  resumen: () => api('/g2/admin/resumen'),

  platos: (params) => api(`/g2/admin/platos${qs(params)}`),
  plato: (id) => api(`/g2/admin/platos/${id}`),
  crearPlato: (body) => api('/g2/admin/platos', { method: 'POST', body }),
  editarPlato: (id, body) => api(`/g2/admin/platos/${id}`, { method: 'PUT', body }),
  estadoPlato: (id, body) => api(`/g2/admin/platos/${id}/estado`, { method: 'PATCH', body }),
  borrarPlato: (id) => api(`/g2/admin/platos/${id}`, { method: 'DELETE' }),
  subirFoto: (id, body) => api(`/g2/admin/platos/${id}/imagenes`, { method: 'POST', body }),
  fotoPrincipal: (id, img) => api(`/g2/admin/platos/${id}/imagenes/${img}/principal`, { method: 'PATCH' }),
  borrarFoto: (id, img) => api(`/g2/admin/platos/${id}/imagenes/${img}`, { method: 'DELETE' }),
  ingredientes: () => api('/g2/admin/ingredientes'),
  crearIngrediente: (body) => api('/g2/admin/ingredientes', { method: 'POST', body }),
  categorias: () => api('/g2/admin/categorias'),

  menus: (params) => api(`/g2/admin/menus${qs(params)}`),
  crearMenu: (body) => api('/g2/admin/menus', { method: 'POST', body }),
  editarMenu: (id, body) => api(`/g2/admin/menus/${id}`, { method: 'PUT', body }),
  borrarMenu: (id) => api(`/g2/admin/menus/${id}`, { method: 'DELETE' }),

  pedidos: (params) => api(`/g2/admin/pedidos${qs(params)}`),
  // Endpoint del núcleo: el estado de un pedido lo gestiona el Core.
  estadoPedido: (id, estado) => api(`/core/pedidos/${id}/estado`, { method: 'PATCH', body: { estado } }),

  emprendedores: () => api('/g2/admin/emprendedores'),
  emprendedor: (id) => api(`/g2/admin/emprendedores/${id}`),
  editarEmprendedor: (id, body) => api(`/g2/admin/emprendedores/${id}`, { method: 'PUT', body }),
  consentimiento: (id, body) => api(`/g2/admin/emprendedores/${id}/consentimientos`, { method: 'POST', body }),
  revocar: (idConsentimiento) => api(`/g2/admin/consentimientos/${idConsentimiento}/revocar`, { method: 'PATCH' }),
  publicar: (id) => api(`/g2/admin/emprendedores/${id}/publicar`, { method: 'PATCH' }),
  despublicar: (id) => api(`/g2/admin/emprendedores/${id}/despublicar`, { method: 'PATCH' }),
  horarios: (id, horarios) => api(`/g2/admin/emprendedores/${id}/horarios`, { method: 'PUT', body: { horarios } }),
  crearUbicacion: (id, body) => api(`/g2/admin/emprendedores/${id}/ubicaciones`, { method: 'POST', body }),
  borrarUbicacion: (id) => api(`/g2/admin/ubicaciones/${id}`, { method: 'DELETE' }),
}

/** Lee un archivo como data URL (el backend valida el tipo real y el tamaño máximo de 4 MB). */
export const archivoADataUrl = (archivo) =>
  new Promise((resolver, rechazar) => {
    if (archivo.size > 4 * 1024 * 1024) return rechazar(new Error('La foto pesa más de 4 MB.'))
    const lector = new FileReader()
    lector.onload = () => resolver(lector.result)
    lector.onerror = () => rechazar(new Error('No se pudo leer la foto.'))
    lector.readAsDataURL(archivo)
  })
