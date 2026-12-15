// Acceso de administradores: a qué panel va cada cuenta y qué páginas ve.
// Es solo comodidad de pantalla: los permisos reales los controla la API.
import { MODULOS } from './modulos'

// Módulos que tienen panel. Al agregar el panel de otro grupo, registrar aquí su ruta.
const PANELES = {
  1: '/artesanias/panel',
  2: '/gastronomia/admin',
  3: '/munecas-juguetes/admin',
  4: '/textiles/admin/productos',
  5: '/experiencias/admin',
  6: '/productos-naturales/panel',
}

export const rutaPanel = (modulo) => PANELES[modulo.id] || null

export const esAdminModulo = (user) => user?.rol === 'admin_modulo' && user.bloques?.length > 0
export const esAdmin = (user) => user?.rol === 'superadmin' || esAdminModulo(user)

export const modulosAdministrados = (user) => {
  if (user?.rol === 'superadmin') return MODULOS
  if (!esAdminModulo(user)) return []
  return MODULOS.filter((m) => user.bloques.some((b) => b.codigo === m.codigo))
}

/** Página de entrada de un administrador: su panel, o la lista de paneles si administra varios. */
export const inicioAdmin = (user) => {
  const propios = modulosAdministrados(user)
  if (user?.rol === 'admin_modulo' && propios.length === 1) return rutaPanel(propios[0]) || `/${propios[0].slug}`
  return '/admin'
}

const dentroDe = (ruta, base) => ruta === base || ruta.startsWith(`${base}/`)

export const estaEnUnPanel = (ruta) => Object.values(PANELES).some((p) => dentroDe(ruta, p))

/** Un admin de módulo solo ve su módulo, sus pedidos y la entrada de administración. */
export const puedeVer = (user, ruta) =>
  !esAdminModulo(user) ||
  ['/admin', '/mis-pedidos', ...modulosAdministrados(user).map((m) => `/${m.slug}`)].some((base) => dentroDe(ruta, base))
