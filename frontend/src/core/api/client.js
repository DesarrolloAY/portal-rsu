// Cliente HTTP único del portal. Adjunta el token de Sanctum si hay sesión.
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')
export const TOKEN_KEY = 'rsu_token'

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

export async function api(ruta, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' }
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) headers.Authorization = `Bearer ${token}`
  const esFormData = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !esFormData) headers['Content-Type'] = 'application/json'

  let respuesta
  try {
    respuesta = await fetch(`${BASE}${ruta}`, {
      method,
      headers,
      body: body !== undefined ? (esFormData ? body : JSON.stringify(body)) : undefined,
      signal,
    })
  } catch (e) {
    if (e.name === 'AbortError') throw e
    throw new ApiError('No pudimos conectar con el portal. Revisa tu internet e inténtalo otra vez.', 0)
  }

  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) {
    const primerError = datos.errors && Object.values(datos.errors)[0]?.[0]
    throw new ApiError(primerError || datos.message || 'Ocurrió un error inesperado.', respuesta.status, datos.errors)
  }
  return datos
}
