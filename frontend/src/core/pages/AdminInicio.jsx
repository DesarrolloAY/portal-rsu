import { Link, Navigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { esAdmin, inicioAdmin, modulosAdministrados, rutaPanel } from '../config/admin'

/** /admin: entrada única para todos los administradores. */
export default function AdminInicio() {
  const { user, cargando, abrirLogin, logout } = useAuth()

  if (cargando) return <p className="p-10 text-center text-lg">Cargando...</p>

  if (!esAdmin(user)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold text-terracota-900">Administración del portal</h1>
        <p className="mt-3 text-lg">
          {user ? 'Tu cuenta no es de administrador.' : 'Ingresa con la cuenta de administrador de tu grupo.'}
        </p>
        <button
          type="button"
          onClick={async () => { if (user) await logout(); abrirLogin('Ingresa con tu cuenta de administrador.') }}
          className="mt-6 rounded-xl bg-maiz-400 px-8 py-3 text-lg font-extrabold text-terracota-900 hover:bg-maiz-500"
        >
          {user ? 'Entrar con otra cuenta' : 'Ingresar'}
        </button>
      </div>
    )
  }

  const destino = inicioAdmin(user)
  if (destino !== '/admin') return <Navigate to={destino} replace />

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-3xl font-extrabold text-terracota-900">¿Qué módulo quieres administrar?</h1>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modulosAdministrados(user).map((m) => (
          <li key={m.slug} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow ring-1 ring-black/5" style={{ borderTop: `6px solid ${m.color}` }}>
            <Link to={rutaPanel(m) || `/${m.slug}`} className="block flex-1 p-6 hover:bg-crema">
              <span className="text-3xl" aria-hidden>{m.emoji}</span>
              <span className="mt-2 block text-lg font-extrabold">{m.nombre}</span>
              <span className="block text-stone-600">{rutaPanel(m) ? 'Abrir panel' : 'Sin panel todavía: ver módulo'}</span>
            </Link>
            <Link to={`/admin/whatsapp/${m.slug}`} className="block border-t border-stone-100 px-6 py-3 font-bold text-terracota-700 hover:bg-crema">
              <span aria-hidden>📱</span> WhatsApp de pedidos
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
