import { useEffect, useState } from 'react'
import { formatoSoles } from '../../../../core/config/modulos'
import { Aviso, Campo, Cargando, claseBoton, claseBotonSec, claseInput, TIEMPOS, useCarga } from '../../components/ui'
import { g2Admin } from '../../services/api'

const VACIO = { id_menu: null, id_emprendedor: '', nombre: 'Menú del día', fecha: '', precio: '', activo: true, platos: [] }

/** /gastronomia/admin/menus — menús del día o permanentes (platos de una sola cocinera). */
export default function Menus() {
  const lista = useCarga(() => g2Admin.menus(), [])
  const emprendedores = useCarga(() => g2Admin.emprendedores(), [])
  const [form, setForm] = useState(null)
  const [platosEmp, setPlatosEmp] = useState([])
  const [mensaje, setMensaje] = useState({ tipo: 'ok', texto: '' })

  useEffect(() => {
    if (!form?.id_emprendedor) return setPlatosEmp([])
    g2Admin.platos({ emprendedor: form.id_emprendedor }).then((r) => setPlatosEmp(r.data)).catch(() => setPlatosEmp([]))
  }, [form?.id_emprendedor])

  const editar = (m) =>
    setForm({
      id_menu: m.id_menu,
      id_emprendedor: m.id_emprendedor,
      nombre: m.nombre,
      fecha: m.fecha || '',
      precio: m.precio,
      activo: Boolean(m.activo),
      platos: m.platos.map((p) => ({ id_plato: p.id_plato, tiempo: p.pivot.tiempo })),
    })

  const togglePlato = (idPlato) =>
    setForm((f) => ({
      ...f,
      platos: f.platos.some((p) => p.id_plato === idPlato) ? f.platos.filter((p) => p.id_plato !== idPlato) : [...f.platos, { id_plato: idPlato, tiempo: 'fondo' }],
    }))

  const guardar = async (e) => {
    e.preventDefault()
    const body = { ...form, id_emprendedor: Number(form.id_emprendedor), precio: Number(form.precio), fecha: form.fecha || null }
    try {
      if (form.id_menu) await g2Admin.editarMenu(form.id_menu, body)
      else await g2Admin.crearMenu(body)
      setMensaje({ tipo: 'ok', texto: 'Menú guardado.' })
      setForm(null)
      lista.recargar()
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message })
    }
  }

  const borrar = async (m) => {
    if (!window.confirm(`¿Eliminar el menú “${m.nombre}”?`)) return
    try {
      await g2Admin.borrarMenu(m.id_menu)
      lista.recargar()
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message })
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-between">
        <h2 className="font-display text-2xl font-extrabold">Menús</h2>
        {!form && <button type="button" className={claseBoton} onClick={() => setForm(VACIO)}>+ Nuevo menú</button>}
      </div>
      <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>

      {form && (
        <form onSubmit={guardar} className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-stone-200">
          <div className="grid gap-4 md:grid-cols-4">
            <Campo etiqueta="Cocinera *">
              <select required className={claseInput} value={form.id_emprendedor} onChange={(e) => setForm((f) => ({ ...f, id_emprendedor: e.target.value, platos: [] }))}>
                <option value="">Elige...</option>
                {(emprendedores.datos || []).map((e) => <option key={e.id_emprendedor} value={e.id_emprendedor}>{e.codigo} · {e.nombre_emprendimiento}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Nombre *">
              <input required minLength={3} maxLength={120} className={claseInput} value={form.nombre} onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))} />
            </Campo>
            <Campo etiqueta="Fecha" ayuda="Vacío = todos los días">
              <input type="date" className={claseInput} value={form.fecha} onChange={(e) => setForm((f) => ({ ...f, fecha: e.target.value }))} />
            </Campo>
            <Campo etiqueta="Precio (S/) *">
              <input required type="number" min="0" step="0.10" className={claseInput} value={form.precio} onChange={(e) => setForm((f) => ({ ...f, precio: e.target.value }))} />
            </Campo>
          </div>
          <label className="flex items-center gap-2 font-bold">
            <input type="checkbox" className="h-5 w-5" checked={form.activo} onChange={(e) => setForm((f) => ({ ...f, activo: e.target.checked }))} /> Activo
          </label>

          <fieldset>
            <legend className="mb-2 font-bold">Platos del menú</legend>
            {!form.id_emprendedor ? (
              <p className="text-stone-500">Primero elige la cocinera.</p>
            ) : !platosEmp.length ? (
              <p className="text-stone-500">Esta cocinera aún no tiene platos.</p>
            ) : (
              <ul className="space-y-2">
                {platosEmp.map((p) => {
                  const sel = form.platos.find((x) => x.id_plato === p.id_plato)
                  return (
                    <li key={p.id_plato} className="flex flex-wrap items-center gap-3">
                      <label className="flex min-w-60 items-center gap-2">
                        <input type="checkbox" className="h-5 w-5" checked={Boolean(sel)} onChange={() => togglePlato(p.id_plato)} />
                        {p.nombre}
                      </label>
                      {sel && (
                        <select
                          aria-label={`Tiempo de ${p.nombre}`}
                          className={`${claseInput} w-40`}
                          value={sel.tiempo}
                          onChange={(e) => setForm((f) => ({ ...f, platos: f.platos.map((x) => (x.id_plato === p.id_plato ? { ...x, tiempo: e.target.value } : x)) }))}
                        >
                          {Object.entries(TIEMPOS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                        </select>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </fieldset>
          <div className="flex gap-2">
            <button className={claseBoton}>Guardar menú</button>
            <button type="button" className={claseBotonSec} onClick={() => setForm(null)}>Cancelar</button>
          </div>
        </form>
      )}

      {lista.cargando ? (
        <Cargando />
      ) : lista.error ? (
        <Aviso>{lista.error}</Aviso>
      ) : !lista.datos.length ? (
        <p className="rounded-2xl bg-white p-8 text-center ring-1 ring-stone-200">Aún no hay menús.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lista.datos.map((m) => (
            <article key={m.id_menu} className={`rounded-3xl bg-white p-5 ring-1 ring-stone-200 ${m.activo ? '' : 'opacity-60'}`}>
              <div className="flex items-baseline justify-between">
                <h3 className="text-lg font-extrabold">{m.nombre}</h3>
                <span className="font-extrabold text-terracota-700">{formatoSoles(m.precio)}</span>
              </div>
              <p className="text-sm text-stone-500">{m.codigo_emprendedor} · {m.nombre_emprendimiento} · {m.fecha || 'Permanente'}{m.activo ? '' : ' · Inactivo'}</p>
              <ul className="mt-2 text-sm">
                {m.platos.map((p) => <li key={p.id_plato}><strong>{TIEMPOS[p.pivot.tiempo]}:</strong> {p.nombre}</li>)}
              </ul>
              <div className="mt-3 flex gap-2">
                <button type="button" className={claseBotonSec} onClick={() => editar(m)}>Editar</button>
                <button type="button" className="rounded-xl px-3 py-2 font-bold text-red-700 hover:bg-red-50" onClick={() => borrar(m)}>Eliminar</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
