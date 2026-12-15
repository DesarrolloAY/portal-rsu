import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api, TOKEN_KEY } from '../api/client'

/**
 * Sesión única del portal + "login bajo demanda" estilo Amazon.
 *
 *   const { requireAuth } = useAuth()
 *   requireAuth(() => enviarPedido())   // si no hay sesión abre el modal y, al entrar,
 *                                       // ejecuta enviarPedido() automáticamente.
 */
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [cargando, setCargando] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))
  const [modal, setModal] = useState({ abierto: false, motivo: '' })
  const pendiente = useRef(null)

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return
    api('/core/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setCargando(false))
  }, [])

  const completarSesion = useCallback((datos) => {
    localStorage.setItem(TOKEN_KEY, datos.token)
    setUser(datos.user)
    setModal({ abierto: false, motivo: '' })
    const accion = pendiente.current
    pendiente.current = null
    // Regresa al usuario a lo que estaba haciendo (enviar pedido, comentar...).
    if (accion) setTimeout(() => accion(datos.user), 0)
    return datos.user
  }, [])

  const login = useCallback(
    async (credenciales) => completarSesion(await api('/core/auth/login', { method: 'POST', body: credenciales })),
    [completarSesion],
  )

  const registro = useCallback(
    async (datos) => completarSesion(await api('/core/auth/registro', { method: 'POST', body: datos })),
    [completarSesion],
  )

  const logout = useCallback(async () => {
    try {
      await api('/core/auth/logout', { method: 'POST' })
    } catch {
      /* el token pudo haber vencido; igual cerramos localmente */
    }
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const requireAuth = useCallback(
    (accion, motivo = 'Para continuar, identifícate.') => {
      if (user) return accion(user)
      pendiente.current = accion
      setModal({ abierto: true, motivo })
    },
    [user],
  )

  const abrirLogin = useCallback((motivo = '') => setModal({ abierto: true, motivo }), [])
  const cerrarLogin = useCallback(() => {
    pendiente.current = null
    setModal({ abierto: false, motivo: '' })
  }, [])

  const valor = useMemo(
    () => ({ user, cargando, login, registro, logout, requireAuth, modal, abrirLogin, cerrarLogin }),
    [user, cargando, login, registro, logout, requireAuth, modal, abrirLogin, cerrarLogin],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}

export const ETIQUETA_ROL = {
  superadmin: 'Superadmin G7',
  admin_modulo: 'Admin de módulo',
  emprendedor: 'Emprendedor',
  cliente: 'Cliente',
}
