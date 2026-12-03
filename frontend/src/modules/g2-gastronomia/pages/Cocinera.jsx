import { Link, useParams } from 'react-router'
import PlatoGrid from '../components/PlatoGrid'
import { formatoSoles } from '../../../core/config/modulos'
import { abiertoAhora, Aviso, Cargando, DIAS, TIEMPOS, TIPOS_UBICACION, useCarga } from '../components/ui'
import { g2 } from '../services/api'

/** /gastronomia/cocinera/:slug — perfil público (solo datos autorizados por el consentimiento). */
export default function Cocinera() {
  const { slug } = useParams()
  const { datos, cargando, error } = useCarga(() => g2.cocinera(slug), [slug])

  if (cargando) return <Cargando />
  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Aviso>{error}</Aviso>
        <Link to="/gastronomia" className="mt-4 inline-block font-bold underline">← Volver a Gastronomía</Link>
      </div>
    )
  }

  const { emprendedor: e, horarios, ubicaciones, platos, menus } = datos
  const abierto = abiertoAhora(horarios)

  return (
    <div className="g2-pagina">
      <section className="bg-terracota-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center">
          {e.foto_perfil ? (
            <img src={e.foto_perfil} alt={`Foto de ${e.nombre_publico}`} className="h-36 w-36 rounded-full object-cover ring-4 ring-maiz-400" />
          ) : (
            <span className="grid h-36 w-36 place-items-center rounded-full bg-maiz-400 font-display text-5xl font-extrabold text-terracota-900" aria-hidden>
              {e.nombre_publico[0]}
            </span>
          )}
          <div>
            <nav aria-label="Ruta" className="mb-2 text-sm text-white/80">
              <Link to="/gastronomia" className="underline">Gastronomía</Link> / {e.nombre_emprendimiento}
            </nav>
            <h1 className="font-display text-4xl font-extrabold text-balance">{e.nombre_emprendimiento}</h1>
            <p className="text-xl text-white/90">{e.nombre_publico}</p>
            {horarios.length > 0 && (
              <p className={`mt-3 inline-flex items-center gap-2 rounded-full px-4 py-1 font-extrabold ${abierto ? 'bg-green-800 text-white' : 'bg-white/15 text-white/90'}`}>
                <span className={`h-2.5 w-2.5 rounded-full ${abierto ? 'g2-latido bg-green-300 text-green-300' : 'bg-white/50'}`} aria-hidden />
                {abierto ? 'Abierto ahora' : 'Cerrado ahora'}
              </p>
            )}
            {e.descripcion && <p className="mt-3 max-w-2xl text-lg">{e.descripcion}</p>}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_320px]">
        <div>
          {e.historia && (
            <section className="mb-10">
              <h2 className="mb-3 font-display text-2xl font-extrabold">Su historia</h2>
              <p className="whitespace-pre-line text-lg leading-relaxed">{e.historia}</p>
            </section>
          )}

          {menus.length > 0 && (
            <section className="mb-10">
              <h2 className="mb-3 font-display text-2xl font-extrabold">Menús</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {menus.map((m) => (
                  <article key={m.id_menu} className="rounded-3xl bg-white p-5 ring-1 ring-stone-200">
                    <div className="flex items-baseline justify-between">
                      <h3 className="text-xl font-extrabold">{m.nombre}</h3>
                      <span className="text-xl font-extrabold text-terracota-700">{formatoSoles(m.precio)}</span>
                    </div>
                    <p className="text-sm text-stone-500">
                      {m.fecha ? new Date(`${m.fecha}T12:00:00`).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Todos los días'}
                    </p>
                    <ul className="mt-2 space-y-1">
                      {m.platos.map((p) => (
                        <li key={p.id_plato}>
                          <span className="font-bold text-stone-500">{TIEMPOS[p.tiempo]}:</span>{' '}
                          {p.publicado ? <Link className="underline" to={`/gastronomia/plato/${p.id_plato}`}>{p.nombre}</Link> : p.nombre}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>
          )}

          <h2 className="mb-4 font-display text-2xl font-extrabold">Platos</h2>
          <PlatoGrid items={platos} cargando={false} error="" vacio="Esta cocinera aún no publica platos." />
        </div>

        <aside className="space-y-6">
          <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200">
            <h2 className="mb-3 text-xl font-extrabold">Horario de atención</h2>
            {horarios.length ? (
              <ul className="space-y-1">
                {horarios.map((h) => (
                  <li key={`${h.dia_semana}-${h.hora_inicio}`} className="flex justify-between gap-2">
                    <span className="font-bold">{DIAS[h.dia_semana]}</span>
                    <span>{h.hora_inicio.slice(0, 5)} – {h.hora_fin.slice(0, 5)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-stone-500">Coordina el horario por WhatsApp.</p>
            )}
          </section>

          <section className="rounded-3xl bg-white p-5 ring-1 ring-stone-200">
            <h2 className="mb-3 text-xl font-extrabold">Dónde encontrarla</h2>
            {ubicaciones.length ? (
              <ul className="space-y-3">
                {ubicaciones.map((u) => (
                  <li key={u.id_ubicacion}>
                    <span className="text-sm font-bold uppercase text-terracota-600">{TIPOS_UBICACION[u.tipo]}</span>
                    <span className="block font-bold">{u.nombre_lugar}</span>
                    {u.direccion_referencial && <span className="block text-stone-600">{u.direccion_referencial}</span>}
                    {u.distrito && <span className="block text-stone-600">{u.distrito}</span>}
                    {u.latitud && u.longitud && (
                      <a
                        className="text-sm font-bold text-terracota-700 underline"
                        href={`https://www.google.com/maps?q=${u.latitud},${u.longitud}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Ver en el mapa
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-stone-500">La entrega se coordina por WhatsApp.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
