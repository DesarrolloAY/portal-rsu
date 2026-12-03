import { Link } from 'react-router'
import { useAuth } from '../../../core/auth/AuthContext'
import { Cargando, ErrorCarga, SelloRSU, useCarga } from '../components/comunes'
import { g5, perfilDe, portada, TIPOS } from '../lib'

/** Portada del módulo: quiénes ofrecen y qué se puede vivir o pedir con cada uno. */
export default function Portada() {
  const { user } = useAuth()
  const { datos, error, cargando, recargar } = useCarga(async (signal) => {
    const [e, c] = await Promise.all([g5('/emprendedores', { signal }), g5('/catalogo', { signal })])
    return { emprendedores: e.emprendedores, catalogo: c.catalogo }
  })

  if (cargando) return <Cargando />
  if (error) return <ErrorCarga error={error} reintentar={recargar} />

  const esAdmin = user && (user.rol === 'superadmin' || (user.rol === 'admin_modulo' && user.bloques?.some((b) => b.codigo === 'G5')))

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="max-w-3xl">
        <p className="g5-acento text-lg font-bold">Turismo y Recreación</p>
        <h1 className="font-display mt-1 text-[clamp(2.25rem,6vw,3.75rem)] leading-[1.05]">Experiencias Vivas Cusco</h1>
        <p className="g5-tinta-2 mt-4 text-xl">
          Come en una quinta del Valle Sur o recibe hierbas y artesanías de la comunidad. Reservas y pedidos van
          directo a cada familia, sin intermediarios.
        </p>
      </header>

      {(user?.rol === 'emprendedor' || esAdmin) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {user.rol === 'emprendedor' && <Link to="panel" className="g5-boton">Ir a mi panel</Link>}
          {esAdmin && <Link to="admin" className="g5-boton">Administrar el bloque 5</Link>}
        </div>
      )}

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        {datos.emprendedores.map((e) => {
          const items = datos.catalogo.filter((c) => c.id_emprendedor === e.id_emprendedor)
          const foto = items.map(portada).find(Boolean)
          const p = perfilDe(e)
          const verificado = items.length > 0 && items.every((i) => i.verificado_rsu)
          const tipos = [...new Set(items.map((i) => TIPOS[i.tipo_item]))]
          return (
            <article key={e.id_emprendedor} className="g5-tarjeta flex flex-col overflow-hidden">
              {foto && (
                <img src={foto.url_imagen} alt={foto.texto_alternativo} loading="lazy" className="aspect-[16/9] w-full object-cover" />
              )}
              <div className="flex flex-1 flex-col p-6">
                {verificado && <SelloRSU className="mb-2" />}
                <h2 className="font-display text-3xl">{e.nombre_emprendimiento}</h2>
                <p className="g5-tinta-2 mt-1 text-lg">{e.nombre_publico} · {p.ubicacion}</p>
                <p className="mt-3 text-lg">{e.descripcion}</p>
                {tipos.length > 0 && <p className="g5-tinta-2 mt-3">{tipos.join(', ')}</p>}
                <div className="mt-auto pt-6">
                  <Link to={e.slug} className="g5-boton">
                    {p.tipo_operacion === 'reserva_quinta' ? 'Ver la carta y reservar' : 'Ver productos y pedir'}
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      {!datos.emprendedores.length && (
        <p className="g5-tinta-2 mt-10 text-lg">Pronto verás aquí a los emprendedores del bloque.</p>
      )}
    </div>
  )
}
