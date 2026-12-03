import { Link } from 'react-router'
import { useAuth } from '../../../core/auth/AuthContext'
import { Aviso, Boton, VERDE_OSC } from './Ui'

export const puedeAdministrar = (user) =>
  Boolean(user) && (user.rol === 'superadmin' || (user.rol === 'admin_modulo' && user.bloques?.some((b) => b.id_bloque === 6)))

/** El módulo no tiene login propio: usa el modal de acceso del portal (login único de G7). */
export default function PanelGuard({ children }) {
  const { user, cargando, abrirLogin } = useAuth()

  if (cargando) return <p className="p-12 text-center text-xl">Cargando…</p>

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold" style={{ color: VERDE_OSC }}>Panel de Raíces Naturales</h1>
        <p className="mt-3 text-lg text-stone-700">Este espacio es solo para el equipo que administra el módulo. Ingrese con su cuenta del portal.</p>
        <Boton className="mt-6" onClick={() => abrirLogin('Ingrese con su cuenta de administrador del módulo.')}>Ingresar</Boton>
      </div>
    )
  }

  if (!puedeAdministrar(user)) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-16">
        <Aviso>Su cuenta no tiene permiso para administrar Productos Naturales.</Aviso>
        <Link to="/productos-naturales" className="inline-block text-lg font-bold underline">← Volver al catálogo</Link>
      </div>
    )
  }
  return children
}
