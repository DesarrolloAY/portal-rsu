import { useState } from 'react'
import { Link } from 'react-router'
import { formatoSoles } from '../../../../core/config/modulos'
import { Aviso, Cargando, claseBoton, claseInput, Estado, Paginacion, useCarga } from '../../components/ui'
import { g2Admin } from '../../services/api'

/** /gastronomia/admin/platos — listado con filtros y acciones rápidas. */
export default function Platos() {
  const [filtros, setFiltros] = useState({ estado: '', emprendedor: '', q: '', page: 1 })
  const [mensaje, setMensaje] = useState({ tipo: 'ok', texto: '' })
  const lista = useCarga(() => g2Admin.platos(filtros), [filtros.estado, filtros.emprendedor, filtros.q, filtros.page])
  const emprendedores = useCarga(() => g2Admin.emprendedores(), [])

  const accion = async (promesa, ok) => {
    setMensaje({ tipo: 'ok', texto: '' })
    try {
      await promesa
      setMensaje({ tipo: 'ok', texto: ok })
      lista.recargar()
    } catch (e) {
      setMensaje({ tipo: 'error', texto: e.message })
    }
  }

  const filtrar = (cambios) => setFiltros((f) => ({ ...f, ...cambios, page: 1 }))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-56 flex-1">
          <span className="block font-bold">Buscar</span>
          <input className={claseInput} placeholder="Nombre del plato" onKeyDown={(e) => e.key === 'Enter' && filtrar({ q: e.target.value })} />
        </label>
        <label>
          <span className="block font-bold">Estado</span>
          <select className={claseInput} value={filtros.estado} onChange={(e) => filtrar({ estado: e.target.value })}>
            <option value="">Todos</option>
            {['publicado', 'borrador', 'agotado', 'oculto'].map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </label>
        <label>
          <span className="block font-bold">Cocinera</span>
          <select className={claseInput} value={filtros.emprendedor} onChange={(e) => filtrar({ emprendedor: e.target.value })}>
            <option value="">Todas</option>
            {(emprendedores.datos || []).map((e) => (
              <option key={e.id_emprendedor} value={e.id_emprendedor}>{e.codigo} · {e.nombre_emprendimiento}</option>
            ))}
          </select>
        </label>
        <Link to="/gastronomia/admin/platos/nuevo" className={claseBoton}>+ Nuevo plato</Link>
      </div>

      <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>

      {lista.cargando ? (
        <Cargando />
      ) : lista.error ? (
        <Aviso>{lista.error}</Aviso>
      ) : !lista.datos.data.length ? (
        <p className="rounded-2xl bg-white p-8 text-center text-lg ring-1 ring-stone-200">No hay platos con ese filtro. Crea el primero con “Nuevo plato”.</p>
      ) : (
        <div className="overflow-x-auto rounded-3xl bg-white ring-1 ring-stone-200">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-stone-50 text-sm text-stone-600">
              <tr><th className="p-3">Plato</th><th>Cocinera</th><th>Precio</th><th>Estado</th><th>Hoy</th><th className="p-3 text-right">Acciones</th></tr>
            </thead>
            <tbody>
              {lista.datos.data.map((p) => (
                <tr key={p.id_plato} className="border-t border-stone-100">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {p.imagen ? <img src={p.imagen} alt="" className="h-12 w-16 rounded-lg object-cover" /> : <span className="grid h-12 w-16 place-items-center rounded-lg bg-stone-100 text-xs">Sin foto</span>}
                      <span>
                        <span className="block font-bold">{p.nombre}</span>
                        <span className="text-sm text-stone-500">{p.categoria || 'Sin categoría'}</span>
                      </span>
                    </div>
                  </td>
                  <td className="text-sm">{p.codigo_emprendedor}<br />{p.nombre_emprendimiento}</td>
                  <td className="font-bold">{formatoSoles(p.precio)}</td>
                  <td><Estado valor={p.estado} /></td>
                  <td>
                    <label className="flex items-center gap-1 text-sm">
                      <input
                        type="checkbox"
                        className="h-5 w-5"
                        checked={Boolean(p.disponible_hoy)}
                        onChange={(e) => accion(g2Admin.estadoPlato(p.id_plato, { disponible_hoy: e.target.checked }), 'Disponibilidad actualizada.')}
                      />
                      <span className="sr-only">Disponible hoy</span>
                    </label>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Link to={`/gastronomia/admin/platos/${p.id_plato}`} className="rounded-lg bg-stone-100 px-3 py-1.5 font-bold">Editar</Link>
                      {p.estado !== 'publicado' ? (
                        <button type="button" className="rounded-lg bg-green-700 px-3 py-1.5 font-bold text-white" onClick={() => accion(g2Admin.estadoPlato(p.id_plato, { estado: 'publicado' }), `“${p.nombre}” publicado.`)}>
                          Publicar
                        </button>
                      ) : (
                        <button type="button" className="rounded-lg bg-stone-700 px-3 py-1.5 font-bold text-white" onClick={() => accion(g2Admin.estadoPlato(p.id_plato, { estado: 'oculto' }), `“${p.nombre}” ocultado.`)}>
                          Ocultar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Paginacion pagina={lista.datos} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />
      <p className="text-sm text-stone-500">
        Un plato solo aparece en la vitrina si está publicado, tiene foto y su cocinera está publicada con consentimiento vigente.
      </p>
    </div>
  )
}
