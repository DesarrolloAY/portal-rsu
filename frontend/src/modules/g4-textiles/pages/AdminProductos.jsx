import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { formatoSoles } from '../../../core/config/modulos'
import { adminListarItems, cambiarEstadoProducto, eliminarProducto } from '../services/api'

const ESTADOS = ['borrador', 'publicado', 'agotado', 'oculto']

const COLOR_ESTADO = {
  borrador: 'bg-stone-200 text-stone-700',
  publicado: 'bg-emerald-100 text-emerald-800',
  agotado: 'bg-amber-100 text-amber-800',
  oculto: 'bg-red-100 text-red-800',
}

/** Panel admin_g4: lista de prendas del bloque, con publicar/ocultar/eliminar rápidos. */
export default function AdminProductos() {
  const [items, setItems] = useState(null)
  const [filtro, setFiltro] = useState('')
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const cargar = () => {
    setError('')
    adminListarItems(filtro)
      .then((d) => setItems(d.data))
      .catch((e) => setError(e.message))
  }

  useEffect(cargar, [filtro])

  const alCambiarEstado = async (id, estado) => {
    try {
      await cambiarEstadoProducto(id, estado)
      cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  const alEliminar = async (id) => {
    if (!window.confirm('¿Eliminar esta prenda? Si ya tiene pedidos, se ocultará en vez de borrarse.')) return
    try {
      const r = await eliminarProducto(id)
      setMensaje(r.mensaje || 'Hecho.')
      cargar()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold">Mis prendas</h1>
        <Link to="/textiles/admin/productos/nuevo" className="rounded-xl bg-terracota-700 px-4 py-2 font-bold text-white hover:bg-terracota-800">
          + Nueva prenda
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFiltro('')} className={`rounded-full px-3 py-1 text-sm font-semibold ${filtro === '' ? 'bg-terracota-700 text-white' : 'bg-stone-100'}`}>
          Todas
        </button>
        {ESTADOS.map((e) => (
          <button key={e} type="button" onClick={() => setFiltro(e)} className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${filtro === e ? 'bg-terracota-700 text-white' : 'bg-stone-100'}`}>
            {e}
          </button>
        ))}
      </div>

      {mensaje && <p className="mb-3 rounded-xl bg-emerald-50 p-3 text-emerald-800">{mensaje}</p>}
      {error && <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}

      {!items ? (
        <p>Cargando...</p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-stone-600 ring-1 ring-stone-200">No hay prendas en este filtro.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-stone-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="p-3">Prenda</th>
                <th className="p-3">Emprendedor</th>
                <th className="p-3">Precio</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id_producto} className="border-t border-stone-100">
                  <td className="p-3 font-semibold">
                    <Link to={`/textiles/admin/productos/${p.id_producto}`} className="hover:underline">{p.nombre}</Link>
                  </td>
                  <td className="p-3 text-stone-600">{p.nombre_emprendimiento}</td>
                  <td className="p-3">{formatoSoles(p.precio_base)}</td>
                  <td className="p-3">
                    <select
                      value={p.estado}
                      onChange={(e) => alCambiarEstado(p.id_producto, e.target.value)}
                      className={`rounded-full border-0 px-2 py-1 text-xs font-bold capitalize ${COLOR_ESTADO[p.estado]}`}
                    >
                      {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-3">
                      <Link to={`/textiles/admin/productos/${p.id_producto}`} className="font-semibold text-terracota-700 hover:underline">Editar</Link>
                      <button type="button" onClick={() => alEliminar(p.id_producto)} className="font-semibold text-red-700 hover:underline">Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
