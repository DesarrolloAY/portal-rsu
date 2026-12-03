import { useState } from 'react'
import { useAuth } from '../../core/auth/AuthContext'
import CatalogoGrid from '../../core/components/CatalogoGrid'
import { useApi } from '../../core/components/useApi'
import { moduloPorSlug } from '../../core/config/modulos'
import AdminPanel from './AdminPanel'
import PreguntasFrecuentes from './PreguntasFrecuentes'

const modulo = moduloPorSlug('munecas-juguetes')

export default function Modulo() {
  const { user } = useAuth()
  const { datos, cargando, error } = useApi('/g3/catalogo')
  const { datos: datosConfig } = useApi('/g3/configuracion')
  const [configuracionActualizada, setConfiguracionActualizada] = useState(null)
  const [adminAbierto, setAdminAbierto] = useState(false)
  const configuracion = configuracionActualizada || datosConfig?.configuracion
  const puedeAdministrar = user?.rol === 'superadmin'
    || (user?.rol === 'admin_modulo' && user.bloques?.some((bloque) => bloque.id_bloque === 3))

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
        {puedeAdministrar && (
          <button type="button" aria-expanded={adminAbierto} onClick={() => setAdminAbierto((abierto) => !abierto)} className="mb-6 rounded-xl border-2 border-terracota-700 px-5 py-3 font-bold text-terracota-700">
            {adminAbierto ? 'Cerrar administración' : 'Administrar módulo'}
          </button>
        )}
        {adminAbierto && puedeAdministrar && (
          <AdminPanel usuario={user} onConfiguracionActualizada={(config) => {
            setConfiguracionActualizada(config)
          }} />
        )}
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
