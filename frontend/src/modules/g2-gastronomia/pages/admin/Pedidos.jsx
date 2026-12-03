import { useState } from 'react'
import { formatoSoles } from '../../../../core/config/modulos'
import { Aviso, Cargando, claseInput, Estado, Paginacion, useCarga } from '../../components/ui'
import { g2Admin } from '../../services/api'

const ESTADOS = ['enviado_whatsapp', 'confirmado', 'entregado', 'cancelado']
const SIGUIENTE = { enviado_whatsapp: ['confirmado', 'cancelado'], confirmado: ['entregado', 'cancelado'] }
const ETIQUETA = { confirmado: 'Confirmar', entregado: 'Marcar entregado', cancelado: 'Cancelar' }

/** /gastronomia/admin/pedidos — bandeja; el estado se cambia con el endpoint del núcleo. */
export default function Pedidos() {
  const [filtros, setFiltros] = useState({ estado: '', q: '', page: 1 })
  const [mensaje, setMensaje] = useState({ tipo: 'ok', texto: '' })
  const lista = useCarga(() => g2Admin.pedidos(filtros), [filtros.estado, filtros.q, filtros.page])

  const cambiar = async (p, estado) => {
    if (estado === 'cancelado' && !window.confirm(`¿Cancelar el pedido ${p.codigo}?`)) return
    try {
      await g2Admin.estadoPedido(p.id_pedido, estado)
      setMensaje({ tipo: 'ok', texto: `Pedido ${p.codigo}: ${estado}.` })
      lista.recargar()
    } catch (e) {
      setMensaje({ tipo: 'error', texto: e.message })
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-56 flex-1">
          <span className="block font-bold">Buscar por código o cliente</span>
          <input className={claseInput} onKeyDown={(e) => e.key === 'Enter' && setFiltros((f) => ({ ...f, q: e.target.value, page: 1 }))} />
        </label>
        <label>
          <span className="block font-bold">Estado</span>
          <select className={claseInput} value={filtros.estado} onChange={(e) => setFiltros((f) => ({ ...f, estado: e.target.value, page: 1 }))}>
            <option value="">Todos</option>
            {ESTADOS.map((e) => <option key={e} value={e}>{e.replace('_', ' ')}</option>)}
          </select>
        </label>
      </div>
      <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>

      {lista.cargando ? (
        <Cargando />
      ) : lista.error ? (
        <Aviso>{lista.error}</Aviso>
      ) : !lista.datos.data.length ? (
        <p className="rounded-2xl bg-white p-8 text-center text-lg ring-1 ring-stone-200">No hay pedidos todavía.</p>
      ) : (
        <div className="space-y-4">
          {lista.datos.data.map((p) => (
            <article key={p.id_pedido} className="rounded-3xl bg-white p-5 ring-1 ring-stone-200">
              <header className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold">{p.codigo}</h3>
                  <p className="text-sm text-stone-500">
                    {/* Laravel (config del núcleo) guarda en UTC: se convierte a la hora de Lima. */}
                    {new Date(`${p.created_at.replace(' ', 'T')}Z`).toLocaleString('es-PE', { timeZone: 'America/Lima' })} · {p.nombre_emprendimiento}
                  </p>
                </div>
                <Estado valor={p.estado} />
              </header>
              <p className="mt-2"><strong>Cliente:</strong> {p.nombre_cliente}{p.telefono_cliente ? ` · ${p.telefono_cliente}` : ''}</p>
              <ul className="mt-2 divide-y divide-stone-100">
                {p.detalles.map((d) => (
                  <li key={`${d.id_plato}-${d.observacion}`} className="flex justify-between gap-2 py-1">
                    <span>{d.cantidad} × {d.nombre}{d.observacion && <em className="text-stone-500"> — {d.observacion}</em>}</span>
                    <span>{formatoSoles(d.subtotal)}</span>
                  </li>
                ))}
              </ul>
              {p.notas_cliente && <p className="mt-2 rounded-xl bg-crema p-2 text-sm"><strong>Notas:</strong> {p.notas_cliente}</p>}
              <footer className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xl font-extrabold">{formatoSoles(p.total)}</span>
                <div className="flex gap-2">
                  {(SIGUIENTE[p.estado] || []).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => cambiar(p, s)}
                      className={`rounded-xl px-4 py-2 font-bold ${s === 'cancelado' ? 'text-red-700 ring-1 ring-red-200 hover:bg-red-50' : 'bg-terracota-700 text-white hover:bg-terracota-900'}`}
                    >
                      {ETIQUETA[s]}
                    </button>
                  ))}
                </div>
              </footer>
            </article>
          ))}
        </div>
      )}
      <Paginacion pagina={lista.datos} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />
    </div>
  )
}
