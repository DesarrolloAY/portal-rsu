import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { formatoSoles } from '../../../../core/config/modulos'
import PanelGuard from '../../components/PanelGuard'
import { Aviso, Boton, ESTADO, Etiqueta, REVISION, VERDE, VERDE_OSC, entrada } from '../../components/Ui'
import { g6 } from '../../services/g6'

export default function PanelProductos() {
  return <PanelGuard><Lista /></PanelGuard>
}

function Lista() {
  const [filtros, setFiltros] = useState({ q: '', estado: '', revision: '', page: 1 })
  const [res, setRes] = useState(null)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [resumen, setResumen] = useState(null)
  const cargarResumen = useCallback(() => { g6.admin.resumen().then(setResumen).catch(() => {}) }, [])
  useEffect(cargarResumen, [cargarResumen])

  const cargar = useCallback(() => {
    setError('')
    g6.admin.lista(filtros).then(setRes).catch((e) => setError(e.message))
  }, [filtros])
  useEffect(cargar, [cargar])

  const poner = (k, v) => setFiltros((f) => ({ ...f, [k]: v, page: k === 'page' ? v : 1 }))

  const alternar = async (p) => {
    setInfo(''); setError('')
    try {
      await g6.admin.disponibilidad(p.id_producto, { estado: p.estado === 'publicado' ? 'oculto' : 'publicado' })
      setInfo(p.estado === 'publicado' ? `«${p.nombre}» ya no se ve en la tienda.` : `«${p.nombre}» ahora se ve en la tienda.`)
      cargar(); cargarResumen()
    } catch (e) { setError(e.message) }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/productos-naturales" className="text-lg font-bold underline" style={{ color: VERDE }}>← Ver la tienda</Link>
          <h1 className="font-display text-4xl font-extrabold" style={{ color: VERDE_OSC }}>Productos del módulo</h1>
        </div>
        <Link to="/productos-naturales/panel/nuevo" style={{ backgroundColor: VERDE }} className="inline-flex min-h-12 items-center rounded-xl px-6 text-lg font-extrabold text-white hover:brightness-90">+ Nuevo producto</Link>
      </div>

      {resumen && (
        <section aria-label="Resumen" className="mt-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {[
              ['Productos', resumen.total, {}, 'bg-white'],
              ['Publicados', resumen.publicados, { estado: 'publicado' }, 'bg-green-50'],
              ['Por revisar', resumen.por_revisar, { revision: 'pendiente' }, resumen.por_revisar ? 'bg-amber-50' : 'bg-white'],
              ['Con observaciones', resumen.observados, { revision: 'observada' }, resumen.observados ? 'bg-red-50' : 'bg-white'],
              ['Agotados', resumen.agotados, { estado: 'agotado' }, resumen.agotados ? 'bg-amber-50' : 'bg-white'],
            ].map(([t, n, filtro, fondo]) => (
              <button key={t} type="button" onClick={() => setFiltros({ q: '', estado: '', revision: '', page: 1, ...filtro })}
                className={`rounded-2xl p-4 text-left ring-1 ring-stone-200 hover:ring-stone-400 ${fondo}`}>
                <span className="block font-display text-4xl font-extrabold" style={{ color: VERDE_OSC }}>{n}</span>
                <span className="block text-lg font-bold">{t}</span>
              </button>
            ))}
          </div>
          {resumen.stock_bajo.length > 0 && (
            <p className="mt-3 rounded-2xl bg-amber-50 p-4 text-lg font-semibold text-amber-900 ring-1 ring-amber-200">
              Stock bajo: {resumen.stock_bajo.map((p) => `${p.nombre} (${p.stock})`).join(' · ')}
            </p>
          )}
        </section>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <input className={entrada} placeholder="Buscar por nombre" aria-label="Buscar por nombre" value={filtros.q} onChange={(e) => poner('q', e.target.value)} />
        <select className={entrada} aria-label="Estado" value={filtros.estado} onChange={(e) => poner('estado', e.target.value)}>
          <option value="">Todos los estados</option>{Object.entries(ESTADO).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}
        </select>
        <select className={entrada} aria-label="Revisión" value={filtros.revision} onChange={(e) => poner('revision', e.target.value)}>
          <option value="">Toda revisión</option>{Object.entries(REVISION).map(([k, [t]]) => <option key={k} value={k}>{t}</option>)}
        </select>
      </div>

      <div className="mt-4 space-y-3"><Aviso>{error}</Aviso><Aviso tipo="ok">{info}</Aviso></div>

      {!res && !error && <p className="py-10 text-center text-xl">Cargando…</p>}
      {res?.data.length === 0 && <p className="py-10 text-center text-xl text-stone-600">No hay productos con ese filtro.</p>}

      <ul className="mt-6 space-y-3">
        {res?.data.map((p) => (
          <li key={p.id_producto} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-stone-200">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-100">
              {p.imagen ? <img src={p.imagen} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-3xl" aria-hidden>🌿</span>}
            </div>
            <div className="min-w-[12rem] flex-1">
              <p className="text-xl font-extrabold">{p.nombre}</p>
              <p className="text-base text-stone-600">{p.nombre_emprendimiento} · {formatoSoles(p.precio)} · Stock {p.stock}</p>
              <div className="mt-1 flex flex-wrap gap-2"><Etiqueta mapa={ESTADO} valor={p.estado} /><Etiqueta mapa={REVISION} valor={p.revision_estado} /></div>
              {p.revision_estado === 'observada' && p.observacion_revision && <p className="mt-1 text-base text-red-800">Observación: {p.observacion_revision}</p>}
              {!Number(p.emprendedor_publico) && <p className="mt-1 text-base font-semibold text-amber-800">El emprendedor aún no es público (falta su consentimiento): no se verá en la tienda.</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to={`/productos-naturales/panel/${p.id_producto}`} className="inline-flex min-h-12 items-center rounded-xl border-2 border-stone-300 px-5 text-lg font-bold hover:border-stone-500">Editar</Link>
              {['publicado', 'oculto', 'agotado', 'borrador'].includes(p.estado) && (
                <Boton variante="borde" onClick={() => alternar(p)} disabled={p.estado !== 'publicado' && p.revision_estado !== 'aprobada'}
                  title={p.estado !== 'publicado' && p.revision_estado !== 'aprobada' ? 'Primero debe aprobarse en la revisión' : undefined}>
                  {p.estado === 'publicado' ? 'Ocultar' : 'Publicar'}
                </Boton>
              )}
            </div>
          </li>
        ))}
      </ul>

      {res && res.last_page > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Páginas">
          <Boton variante="borde" disabled={res.current_page <= 1} onClick={() => poner('page', res.current_page - 1)}>← Anterior</Boton>
          <span className="text-lg font-bold">Página {res.current_page} de {res.last_page}</span>
          <Boton variante="borde" disabled={res.current_page >= res.last_page} onClick={() => poner('page', res.current_page + 1)}>Siguiente →</Boton>
        </nav>
      )}
    </div>
  )
}
