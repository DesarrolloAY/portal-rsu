import { Link } from 'react-router'
import { useAuth } from '../../../core/auth/AuthContext'

/** Deja pasar solo a superadmin o a un admin_modulo con el bloque 4 asignado. */
export default function AdminGuard({ children }) {
  const { user, cargando, abrirLogin } = useAuth()

  if (cargando) return <p className="p-10 text-center">Cargando sesión...</p>

  if (!user) {
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <p className="mb-4 text-lg font-semibold">Este panel es solo para el equipo de Textiles y Cuero.</p>
        <button type="button" onClick={() => abrirLogin('Ingresa con tu cuenta admin_g4.')} className="rounded-xl bg-terracota-700 px-5 py-2.5 font-bold text-white">
          Ingresar
        </button>
      </div>
    )
  }

  const puede = user.rol === 'superadmin' || (user.rol === 'admin_modulo' && user.bloques?.some((b) => b.codigo === 'G4'))

  if (!puede) {
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <p className="mb-2 text-lg font-semibold text-terracota-700">No tienes permiso para administrar este módulo.</p>
        <p className="text-stone-600">Ingresa con la cuenta admin_g4 asignada al bloque de Textiles y Cuero.</p>
        <Link to="/textiles" className="mt-4 inline-block underline">Volver al catálogo</Link>
      </div>
    )
  }

  return children
}
