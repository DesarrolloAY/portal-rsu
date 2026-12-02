import { Link } from 'react-router'
import { useAuth } from '../../../core/auth/AuthContext'
import '../g4-textiles.css'

/** Deja pasar solo a superadmin o a un admin_modulo con el bloque 4 asignado. */
export default function AdminGuard({ children }) {
  const { user, cargando, abrirLogin } = useAuth()

  if (cargando) return <p className="g4t p-10 text-center">Cargando sesión...</p>

  if (!user) {
    return (
      <div className="g4t mx-auto max-w-md p-10 text-center">
        <p className="g4t-titulo mb-4 text-lg">Este panel es solo para el equipo de Textiles y Cuero.</p>
        <button type="button" onClick={() => abrirLogin('Ingresa con tu cuenta admin_g4.')} className="g4t-boton">
          Ingresar
        </button>
      </div>
    )
  }

  const puede = user.rol === 'superadmin' || (user.rol === 'admin_modulo' && user.bloques?.some((b) => b.codigo === 'G4'))

  if (!puede) {
    return (
      <div className="g4t mx-auto max-w-md p-10 text-center">
        <p className="g4t-titulo mb-2 text-lg" style={{ color: 'var(--g4-oxido)' }}>No tienes permiso para administrar este módulo.</p>
        <p style={{ color: 'var(--g4-700)' }}>Ingresa con la cuenta admin_g4 asignada al bloque de Textiles y Cuero.</p>
        <Link to="/textiles" className="g4t-boton-secundario mt-4 inline-block">Volver al catálogo</Link>
      </div>
    )
  }

  return children
}
