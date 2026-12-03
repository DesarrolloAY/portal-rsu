import { NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../../../core/auth/AuthContext'
import { Cargando, claseBoton } from '../../components/ui'

const ID_BLOQUE = 2

/** ¿El usuario puede administrar el bloque 2? (superadmin o admin_modulo asignado). */
export const puedeAdministrar = (user) =>
  Boolean(user) && (user.rol === 'superadmin' || (user.rol === 'admin_modulo' && user.bloques?.some((b) => Number(b.id_bloque) === ID_BLOQUE)))

const SECCIONES = [
  ['', 'Resumen', true],
  ['platos', 'Platos'],
  ['menus', 'Menús'],
  ['pedidos', 'Pedidos'],
  ['emprendedores', 'Cocineras'],
]

/** /gastronomia/admin — marco del panel. El backend vuelve a verificar el permiso en cada llamada. */
export default function AdminLayout() {
  const { user, cargando, abrirLogin } = useAuth()
  const { pathname } = useLocation()

  if (cargando) return <Cargando texto="Verificando tu sesión..." />

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold">Panel de Gastronomía</h1>
        <p className="mt-3 text-lg">Inicia sesión con la cuenta de administración del Grupo 2.</p>
        <button type="button" className={`${claseBoton} mt-6`} onClick={() => abrirLogin('Ingresa para administrar Gastronomía.')}>
          Iniciar sesión
        </button>
      </div>
    )
  }

  if (!puedeAdministrar(user)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold">Sin acceso</h1>
        <p className="mt-3 text-lg">Tu cuenta no administra el bloque de Gastronomía.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold text-balance">Panel de Sabores y Tradiciones del Cusco</h1>
        <NavLink to="/gastronomia" className="font-bold text-terracota-700 underline decoration-2 underline-offset-4 transition-colors hover:text-terracota-900">
          Ver vitrina pública →
        </NavLink>
      </header>
      <nav aria-label="Secciones del panel" className="mb-8 flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {SECCIONES.map(([ruta, nombre, fin]) => (
          <NavLink
            key={ruta}
            to={ruta ? `/gastronomia/admin/${ruta}` : '/gastronomia/admin'}
            end={fin}
            className={({ isActive }) =>
              `rounded-xl px-4 py-2 font-bold transition-colors duration-150 active:translate-y-px ${isActive ? 'bg-terracota-700 text-white' : 'bg-white ring-1 ring-stone-200 hover:bg-terracota-50'}`
            }
          >
            {nombre}
          </NavLink>
        ))}
      </nav>
      {/* Cada sección entra con un fundido breve; el encabezado y las pestañas no se mueven. */}
      <div key={pathname} className="g2-pagina">
        <Outlet />
      </div>
    </div>
  )
}
