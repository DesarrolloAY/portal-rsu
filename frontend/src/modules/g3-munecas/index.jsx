import { Route, Routes } from 'react-router'
import { useAuth } from '../../core/auth/AuthContext'
import CatalogoGrid from '../../core/components/CatalogoGrid'
import { useApi } from '../../core/components/useApi'
import { moduloPorSlug } from '../../core/config/modulos'
import AdminPanel from './AdminPanel'
import NoEncontrado from '../../core/pages/NoEncontrado'
import PreguntasFrecuentes from './PreguntasFrecuentes'

const modulo = moduloPorSlug('munecas-juguetes')

function Tienda() {
  const { datos, cargando, error } = useApi('/g3/catalogo')
  const { datos: datosConfig } = useApi('/g3/configuracion')
  const configuracion = datosConfig?.configuracion

  return (
    <div>
      <section className="text-white" style={{ background: `linear-gradient(120deg, ${configuracion?.color_hex || modulo.color}, #3d160d)` }}>
        <div className="mx-auto max-w-7xl px-4 py-12">
          <p className="text-5xl" aria-hidden>{configuracion?.icono || modulo.emoji}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold md:text-5xl">{configuracion?.nombre_comercial || modulo.comercial}</h1>
          <p className="mt-2 max-w-2xl text-lg text-white/90">{configuracion?.descripcion || modulo.lema}</p>
          {configuracion?.imagen_portada && (
            <img src={configuracion.imagen_portada} alt="" className="mt-6 max-h-64 rounded-2xl object-cover" />
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10">
        <PreguntasFrecuentes configuracion={configuracion} />
        <h2 className="mb-5 font-display text-2xl font-extrabold">Catálogo</h2>
        {error ? (
          <p role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
            No se pudo conectar con el catálogo. Los productos se mostrarán cuando el servidor esté disponible; no mostramos artículos de ejemplo.
          </p>
        ) : (
          <CatalogoGrid items={datos?.data || []} cargando={cargando} />
        )}
      </div>
    </div>
  )
}

/** Panel del módulo en su propia ruta, igual que los demás. */
function Administracion() {
  const { user, cargando, abrirLogin } = useAuth()
  const permitido = user?.rol === 'superadmin'
    || (user?.rol === 'admin_modulo' && user.bloques?.some((bloque) => bloque.id_bloque === 3))

  if (cargando) return <p className="p-10 text-center text-lg">Cargando...</p>

  if (!permitido) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold">Panel de Muñecas y Juguetes</h1>
        <p className="mt-3 text-lg">{user ? 'Tu cuenta no administra este módulo.' : 'Inicia sesión con la cuenta del Grupo 3.'}</p>
        {!user && (
          <button type="button" onClick={() => abrirLogin('Ingresa con la cuenta de administrador del Grupo 3.')} className="mt-6 rounded-xl bg-maiz-400 px-8 py-3 font-extrabold text-terracota-900">
            Ingresar
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <AdminPanel usuario={user} onConfiguracionActualizada={() => {}} />
    </div>
  )
}

export default function Modulo() {
  return (
    <Routes>
      <Route index element={<Tienda />} />
      <Route path="admin" element={<Administracion />} />
      <Route path="*" element={<NoEncontrado />} />
    </Routes>
  )
}
