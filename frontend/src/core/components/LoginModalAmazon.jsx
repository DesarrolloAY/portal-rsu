import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { esAdmin, estaEnUnPanel, inicioAdmin } from '../config/admin'

/**
 * Modal de "login bajo demanda". Se abre desde requireAuth() al enviar un pedido o comentar;
 * al ingresar o registrarse, AuthContext ejecuta la acción que estaba pendiente.
 */
export default function LoginModalAmazon() {
  const { modal, cerrarLogin, login, registro } = useAuth()
  const [modo, setModo] = useState('ingresar')
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const dialogo = useRef(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    const d = dialogo.current
    if (!d) return
    if (modal.abierto && !d.open) {
      setError('')
      setForm({})
      setModo('ingresar')
      d.showModal()
    }
    if (!modal.abierto && d.open) d.close()
  }, [modal.abierto])

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const enviar = async (e) => {
    e.preventDefault()
    setError('')
    setEnviando(true)
    try {
      if (modo === 'ingresar') {
        const usuario = await login({ login: form.login, password: form.password })
        // Un administrador entra directo a su panel.
        if (esAdmin(usuario) && !estaEnUnPanel(pathname)) navigate(inicioAdmin(usuario))
      } else await registro(form)
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  const campo = 'mt-1 w-full rounded-xl border border-stone-300 px-4 py-3 text-lg focus:border-terracota-600'

  return (
    <dialog
      ref={dialogo}
      onClose={cerrarLogin}
      aria-labelledby="titulo-login"
      className="m-auto w-[min(32rem,94vw)] rounded-3xl p-0 shadow-2xl backdrop:bg-black/50"
    >
      <form onSubmit={enviar} className="p-6 sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="titulo-login" className="font-display text-2xl font-extrabold text-terracota-900">
              {modo === 'ingresar' ? 'Identifícate' : 'Crea tu cuenta en 1 minuto'}
            </h2>
            {modal.motivo && <p className="mt-1 text-stone-600">{modal.motivo}</p>}
          </div>
          <button type="button" onClick={cerrarLogin} className="rounded-full px-3 py-1 text-2xl text-stone-500 hover:bg-stone-100" aria-label="Cerrar">
            ×
          </button>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-xl bg-stone-100 p-1 font-bold" role="tablist">
          {[['ingresar', 'Ya tengo cuenta'], ['registro', 'Soy nuevo']].map(([valor, texto]) => (
            <button
              key={valor}
              type="button"
              role="tab"
              aria-selected={modo === valor}
              onClick={() => { setModo(valor); setError('') }}
              className={`rounded-lg py-2 ${modo === valor ? 'bg-white text-terracota-700 shadow' : 'text-stone-600'}`}
            >
              {texto}
            </button>
          ))}
        </div>

        {modo === 'ingresar' ? (
          <div className="space-y-4">
            <label className="block font-semibold">
              Correo o usuario
              <input name="login" autoComplete="username" required value={form.login || ''} onChange={cambiar} className={campo} />
            </label>
            <label className="block font-semibold">
              Contraseña
              <input name="password" type="password" autoComplete="current-password" required value={form.password || ''} onChange={cambiar} className={campo} />
            </label>
          </div>
        ) : (
          <div className="space-y-4">
            <label className="block font-semibold">
              Nombre y apellido
              <input name="name" autoComplete="name" required minLength={3} value={form.name || ''} onChange={cambiar} className={campo} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block font-semibold">
                Celular
                <input name="telefono" inputMode="numeric" pattern="9[0-9]{8}" placeholder="987654321" value={form.telefono || ''} onChange={cambiar} className={campo} />
              </label>
              <label className="block font-semibold">
                Correo <span className="font-normal text-stone-500">(opcional)</span>
                <input name="email" type="email" autoComplete="email" value={form.email || ''} onChange={cambiar} className={campo} />
              </label>
            </div>
            <label className="block font-semibold">
              Contraseña <span className="font-normal text-stone-500">(mínimo 8)</span>
              <input name="password" type="password" autoComplete="new-password" required minLength={8} value={form.password || ''} onChange={cambiar} className={campo} />
            </label>
            <label className="block font-semibold">
              Repite la contraseña
              <input name="password_confirmation" type="password" autoComplete="new-password" required minLength={8} value={form.password_confirmation || ''} onChange={cambiar} className={campo} />
            </label>
          </div>
        )}

        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{error}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="mt-6 w-full rounded-xl bg-maiz-400 py-3.5 text-lg font-extrabold text-terracota-900 hover:bg-maiz-500 disabled:opacity-60"
        >
          {enviando ? 'Un momento...' : modo === 'ingresar' ? 'Ingresar y continuar' : 'Crear cuenta y continuar'}
        </button>
        <p className="mt-4 text-center text-sm text-stone-500">
          Solo te pedimos datos para enviar tu pedido o comentar. No pedimos DNI ni dirección.
        </p>
      </form>
    </dialog>
  )
}
