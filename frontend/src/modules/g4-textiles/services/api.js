// Cliente del módulo G4 (Textiles y Cuero). Usa SIEMPRE la instancia única de
// src/core/api/client.js (adjunta el Bearer token automáticamente).
import { api } from '../../../core/api/client'

const g4 = (ruta, opciones) => api(`/g4${ruta}`, opciones)

export const obtenerDetalle = (id) => g4(`/catalogo/${id}`)
export const obtenerTallas = () => g4('/tallas')
export const obtenerColores = () => g4('/colores')
export const obtenerCategorias = () => g4('/categorias')
export const obtenerMateriales = () => g4('/materiales')

export const adminListarItems = (estado) => g4(`/admin/items${estado ? `?estado=${estado}` : ''}`)

export const crearCategoria = (datos) => g4('/admin/categorias', { method: 'POST', body: datos })
export const crearMaterial = (datos) => g4('/admin/materiales', { method: 'POST', body: datos })

export const crearProducto = (datos) => g4('/admin/productos', { method: 'POST', body: datos })
export const actualizarProducto = (id, datos) => g4(`/admin/productos/${id}`, { method: 'PUT', body: datos })
export const cambiarEstadoProducto = (id, estado) => g4(`/admin/productos/${id}/estado`, { method: 'PATCH', body: { estado } })
export const eliminarProducto = (id) => g4(`/admin/productos/${id}`, { method: 'DELETE' })

export const crearVariante = (idProducto, datos) => g4(`/admin/productos/${idProducto}/variantes`, { method: 'POST', body: datos })
export const actualizarVariante = (idProducto, idVariante, datos) =>
  g4(`/admin/productos/${idProducto}/variantes/${idVariante}`, { method: 'PUT', body: datos })
export const eliminarVariante = (idProducto, idVariante) =>
  g4(`/admin/productos/${idProducto}/variantes/${idVariante}`, { method: 'DELETE' })

export const crearImagen = (idProducto, datos) => g4(`/admin/productos/${idProducto}/imagenes`, { method: 'POST', body: datos })
export const marcarImagenPrincipal = (idProducto, idImagen) =>
  g4(`/admin/productos/${idProducto}/imagenes/${idImagen}/principal`, { method: 'PATCH' })
export const eliminarImagen = (idProducto, idImagen) =>
  g4(`/admin/productos/${idProducto}/imagenes/${idImagen}`, { method: 'DELETE' })

export const sincronizarMateriales = (idProducto, materiales) =>
  g4(`/admin/productos/${idProducto}/materiales`, { method: 'PUT', body: { materiales } })
