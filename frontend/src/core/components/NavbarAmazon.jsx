import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router'
import { ETIQUETA_ROL, useAuth } from '../auth/AuthContext'
import { useCart } from '../cart/CartContext'
import { esAdmin, esAdminModulo, inicioAdmin, modulosAdministrados, rutaPanel } from '../config/admin'
import { MODULOS } from '../config/modulos'

/** Barra superior global: logo, buscador, cuenta con rol activo y carrito con contador en vivo. */
export default function NavbarAmazon() {
  const { user, abrirLogin, logout } = useAuth()
  const { contador, setAbierto } = useCart()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')
  const [menu, setMenu] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const cerrar = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false)
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [])

  const buscar = (e) => {
    e.preventDefault()
    const texto = q.trim()
    if (texto) navigate(`/buscar?q=${encodeURIComponent(texto)}`)
  }

  const primerNombre = user?.name?.split(' ')[0]
  const soloSuModulo = esAdminModulo(user)
  const propios = modulosAdministrados(user)
  const claseTab = ({ isActive }) => `block rounded-lg px-3 py-2 hover:bg-white/10 ${isActive ? 'bg-white/15 text-maiz-300' : ''}`

  return (
    <header className="sticky top-0 z-40 shadow-md">
      <div className="bg-terracota-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 md:flex-nowrap md:gap-6">
          <Link to="/" className="flex shrink-0 items-center gap-2 rounded-lg px-1" aria-label="Ir al inicio del portal">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-maiz-400 text-xl text-terracota-900" aria-hidden>▲</span>
            <span className="leading-tight">
              <span className="block font-display text-lg font-extrabold">Emprende Digital</span>
              <span className="block text-xs text-maiz-300">Adulto Mayor · RSU UAC</span>
            </span>
          </Link>

          {soloSuModulo ? (
            <p className="order-3 w-full font-display text-lg font-bold text-maiz-300 md:order-none md:flex-1">
              Administración · {propios.map((m) => m.nombre).join(', ')}
            </p>
          ) : (
          <form onSubmit={buscar} role="search" className="order-3 flex w-full md:order-none md:flex-1">
            <label htmlFor="buscador" className="sr-only">Buscar en todo el portal</label>
            <input
              id="buscador"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar chalinas, cerámica, platos, hierbas..."
              className="min-w-0 flex-1 rounded-l-xl border-0 bg-white px-4 py-3 text-tinta placeholder:text-stone-500"
            />
            <button type="submit" className="rounded-r-xl bg-maiz-400 px-5 font-bold text-terracota-900 hover:bg-maiz-500">
              Buscar
            </button>
          </form>
          )}

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            {user?.rol === 'superadmin' && (
              <Link to="/admin" className="rounded-xl border-2 border-maiz-400 px-3 py-2 text-sm font-bold text-maiz-300 hover:bg-white/10">
                <span aria-hidden>⚙️</span> Panel de administración
              </Link>
            )}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => (user ? setMenu((v) => !v) : abrirLogin())}
                className="rounded-xl px-3 py-1.5 text-left hover:bg-white/10"
                aria-haspopup={user ? 'menu' : undefined}
                aria-expanded={user ? menu : undefined}
              >
                <span className="block text-xs text-maiz-300">{user ? `Hola, ${primerNombre}` : 'Hola, identifícate'}</span>
                <span className="block font-bold">
                  {user ? 'Cuenta' : 'Ingresar'}
                  {user && (
                    <span className="ml-2 rounded-full bg-maiz-400 px-2 py-0.5 text-xs font-extrabold text-terracota-900">
                      {ETIQUETA_ROL[user.rol] || user.rol}
                    </span>
                  )}
                </span>
              </button>

              {user && menu && (
                <div role="menu" className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl bg-white text-tinta shadow-xl ring-1 ring-black/5">
                  <div className="border-b border-stone-100 px-4 py-3 text-sm">
                    <p className="font-bold">{user.name}</p>
                    <p className="text-stone-500">@{user.username}</p>
                    {user.bloques?.length > 0 && (
                      <p className="mt-1 text-stone-600">Administra: {user.bloques.map((b) => b.codigo).join(', ')}</p>
                    )}
                  </div>
                  {esAdmin(user) && (
                    <Link role="menuitem" to={inicioAdmin(user)} onClick={() => setMenu(false)} className="block px-4 py-3 font-bold hover:bg-crema">
                      Panel de administración
                    </Link>
                  )}
                  <Link role="menuitem" to="/mis-pedidos" onClick={() => setMenu(false)} className="block px-4 py-3 hover:bg-crema">
                    Mis pedidos
                  </Link>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={async () => { setMenu(false); await logout(); navigate('/') }}
                    className="block w-full px-4 py-3 text-left text-terracota-700 hover:bg-crema"
                  >
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setAbierto(true)}
              className="relative flex items-center gap-2 rounded-xl px-3 py-2 font-bold hover:bg-white/10"
              aria-label={`Abrir carrito, ${contador} productos`}
            >
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="10" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" />
              </svg>
              <span className="absolute -top-0.5 left-7 min-w-6 rounded-full bg-maiz-400 px-1.5 text-center text-sm font-extrabold text-terracota-900" aria-live="polite">
                {contador}
              </span>
              <span className="hidden sm:inline">Carrito</span>
            </button>
          </div>
        </div>
      </div>

      <nav aria-label="Módulos del portal" className="bg-terracota-700 text-white">
        <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2 py-1.5 text-sm font-semibold">
          {soloSuModulo ? propios.map((m) => (
            <Fragment key={m.slug}>
              {rutaPanel(m) && (
                <li className="shrink-0">
                  <NavLink to={rutaPanel(m)} className={claseTab}>
                    <span aria-hidden>⚙️</span> Panel de administración
                  </NavLink>
                </li>
              )}
              <li className="shrink-0">
                <NavLink to={`/admin/whatsapp/${m.slug}`} className={claseTab}>
                  <span aria-hidden>📱</span> WhatsApp de pedidos
                </NavLink>
              </li>
              <li className="shrink-0">
                <NavLink to={`/${m.slug}`} end className={claseTab}>
                  <span aria-hidden>{m.emoji}</span> Ver mi tienda
                </NavLink>
              </li>
              {!rutaPanel(m) && <li className="self-center px-3 text-maiz-300">Este módulo todavía no tiene panel</li>}
            </Fragment>
          )) : MODULOS.map((m) => (
            <li key={m.slug} className="shrink-0">
              <NavLink to={`/${m.slug}`} className={claseTab}>
                <span aria-hidden>{m.emoji}</span> {m.nombre}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
