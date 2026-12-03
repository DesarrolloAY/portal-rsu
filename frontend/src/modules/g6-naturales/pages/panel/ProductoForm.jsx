import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import PanelGuard from '../../components/PanelGuard'
import { Aviso, Boton, Campo, ESTADO, Etiqueta, REVISION, VERDE, VERDE_OSC, entrada } from '../../components/Ui'
import { g6 } from '../../services/g6'

const VACIO = { id_emprendedor: '', id_categoria: '', nombre: '', descripcion: '', presentacion: '', usos_tradicionales: '', advertencias: '', precio: '', stock: 0, ingredientes: [] }

export default function ProductoForm() {
  return <PanelGuard><Formulario /></PanelGuard>
}

function Seccion({ titulo, children }) {
  return (
    <section className="rounded-3xl bg-white p-6 ring-1 ring-stone-200">
      <h2 className="mb-4 font-display text-2xl font-extrabold" style={{ color: VERDE_OSC }}>{titulo}</h2>
      {children}
    </section>
  )
}

function Formulario() {
  const { id } = useParams()
  const nav = useNavigate()
  const nuevo = !id

  const [f, setF] = useState(VACIO)
  const [prod, setProd] = useState(null) // fila actual (estado, revisión, stock…)
  const [fotos, setFotos] = useState([])
  const [cats, setCats] = useState([])
  const [emps, setEmps] = useState([])
  const [ings, setIngs] = useState([])
  const [obs, setObs] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const fileRef = useRef(null)

  const cargar = async () => {
    const d = await g6.admin.ver(id)
    setProd(d.item); setFotos(d.imagenes)
    setF({
      id_emprendedor: d.item.id_emprendedor, id_categoria: d.item.id_categoria ?? '', nombre: d.item.nombre, descripcion: d.item.descripcion ?? '',
      presentacion: d.item.presentacion ?? '', usos_tradicionales: d.item.usos_tradicionales ?? '', advertencias: d.item.advertencias ?? '',
      precio: d.item.precio, stock: d.item.stock, ingredientes: d.ingredientes,
    })
    setObs(d.item.observacion_revision ?? '')
  }

  useEffect(() => {
    Promise.all([g6.categorias(), g6.admin.emprendedores(), g6.admin.ingredientes()])
      .then(([c, e, i]) => {
        setCats(c); setEmps(e); setIngs(i)
        if (nuevo && e.length === 1) setF((x) => ({ ...x, id_emprendedor: e[0].id_emprendedor }))
      }).catch((e) => setError(e.message))
    if (!nuevo) cargar().catch((e) => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const aviso = (m) => { setOk(m); setError('') }
  const falla = (e) => { setError(e.message); setOk('') }
  const accion = async (fn, mensaje) => {
    setOcupado(true)
    try { await fn(); await cargar(); aviso(mensaje) } catch (e) { falla(e) } finally { setOcupado(false) }
  }

  const guardar = async (e) => {
    e.preventDefault()
    setOcupado(true)
    const cuerpo = { ...f, id_categoria: f.id_categoria || null, precio: Number(f.precio), stock: Number(f.stock) }
    try {
      if (nuevo) {
        const p = await g6.admin.crear(cuerpo)
        nav(`/productos-naturales/panel/${p.id_producto}`, { replace: true })
      } else {
        delete cuerpo.id_emprendedor
        const antes = prod.revision_estado
        await g6.admin.editar(id, cuerpo)
        await cargar()
        aviso(antes === 'aprobada' ? 'Guardado. Si cambió textos o ingredientes, el producto volvió a revisión.' : 'Cambios guardados.')
      }
    } catch (err) { falla(err) } finally { setOcupado(false) }
  }

  const alternarIng = (idIng) =>
    setF((x) => ({ ...x, ingredientes: x.ingredientes.includes(idIng) ? x.ingredientes.filter((i) => i !== idIng) : [...x.ingredientes, idIng] }))

  const subirFoto = (e) => {
    const a = e.target.files[0]
    if (a) accion(() => g6.admin.subirFoto(id, a, f.nombre), 'Foto subida.')
    e.target.value = ''
  }

  const borrar = async () => {
    if (!window.confirm(`¿Eliminar «${prod.nombre}»? Esta acción no se puede deshacer.`)) return
    try { const r = await g6.admin.borrar(id); alert(r.message); nav('/productos-naturales/panel') } catch (err) { falla(err) }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <Link to="/productos-naturales/panel" className="text-lg font-bold underline" style={{ color: VERDE }}>← Volver a la lista</Link>
        <h1 className="font-display text-4xl font-extrabold" style={{ color: VERDE_OSC }}>{nuevo ? 'Nuevo producto' : prod?.nombre || 'Producto'}</h1>
        {prod && <div className="mt-2 flex flex-wrap gap-2"><Etiqueta mapa={ESTADO} valor={prod.estado} /><Etiqueta mapa={REVISION} valor={prod.revision_estado} /></div>}
      </div>

      <div className="space-y-3 [&:empty]:hidden" aria-live="polite"><Aviso>{error}</Aviso><Aviso tipo="ok">{ok}</Aviso></div>

      <form onSubmit={guardar} className="space-y-6">
        <Seccion titulo="Datos del producto">
          <div className="grid gap-5 md:grid-cols-2">
            {nuevo && (
              <Campo etiqueta="Emprendedor">
                <select required className={entrada} value={f.id_emprendedor} onChange={set('id_emprendedor')}>
                  <option value="">Elija…</option>
                  {emps.map((e) => <option key={e.id_emprendedor} value={e.id_emprendedor}>{e.codigo} · {e.nombre_emprendimiento}</option>)}
                </select>
              </Campo>
            )}
            <Campo etiqueta="Nombre"><input required maxLength={150} className={entrada} value={f.nombre} onChange={set('nombre')} /></Campo>
            <Campo etiqueta="Categoría">
              <select className={entrada} value={f.id_categoria} onChange={set('id_categoria')}>
                <option value="">Sin categoría</option>{cats.map((c) => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Presentación" ayuda="Ejemplo: bolsa 100 g, frasco 250 ml"><input maxLength={80} className={entrada} value={f.presentacion} onChange={set('presentacion')} /></Campo>
            <Campo etiqueta="Precio (S/)"><input required type="number" min="0" step="0.10" className={entrada} value={f.precio} onChange={set('precio')} /></Campo>
            <Campo etiqueta="Stock (unidades)"><input type="number" min="0" className={entrada} value={f.stock} onChange={set('stock')} /></Campo>
          </div>
          <div className="mt-5 space-y-5">
            <Campo etiqueta="Descripción"><textarea rows={3} maxLength={2000} className={entrada} value={f.descripcion} onChange={set('descripcion')} /></Campo>
            <Campo etiqueta="Uso tradicional" ayuda="Describa cómo se usa tradicionalmente. No prometa curaciones."><textarea rows={3} maxLength={2000} className={entrada} value={f.usos_tradicionales} onChange={set('usos_tradicionales')} /></Campo>
            <Campo etiqueta="Advertencias" ayuda="Embarazo, alergias, uso externo, menores de edad…"><textarea rows={2} maxLength={500} className={entrada} value={f.advertencias} onChange={set('advertencias')} /></Campo>
            <fieldset>
              <legend className="mb-2 text-lg font-bold">Ingredientes</legend>
              <div className="flex flex-wrap gap-3">
                {ings.map((i) => {
                  const on = f.ingredientes.includes(i.id_ingrediente)
                  return (
                    <label key={i.id_ingrediente} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 px-4 text-lg ${on ? 'border-[#4E7A2E] bg-green-50 font-bold' : 'border-stone-300 bg-white'}`}>
                      <input type="checkbox" className="h-5 w-5" checked={on} onChange={() => alternarIng(i.id_ingrediente)} />
                      {i.nombre}{i.es_alergeno ? ' ⚠' : ''}
                    </label>
                  )
                })}
              </div>
              <p className="mt-2 text-base text-stone-600">¿Falta un ingrediente? Pídalo al Grupo 7 (la lista es común a todo el portal).</p>
            </fieldset>
          </div>
          <Boton type="submit" disabled={ocupado} className="mt-6">{nuevo ? 'Crear producto' : 'Guardar cambios'}</Boton>
        </Seccion>
      </form>

      {!nuevo && prod && (
        <>
          <Seccion titulo="Fotos">
            <p className="mb-4 text-lg text-stone-700">Hasta 6 fotos (JPG, PNG o WebP, máximo 3 MB). La marcada como principal es la que se ve en la tienda.</p>
            <ul className="flex flex-wrap gap-4">
              {fotos.map((im) => (
                <li key={im.id_imagen} className="w-40">
                  <img src={im.url_imagen} alt={im.texto_alternativo} className={`h-40 w-40 rounded-xl object-cover ring-4 ${im.es_principal ? 'ring-[#4E7A2E]' : 'ring-transparent'}`} />
                  <div className="mt-2 flex flex-col gap-1">
                    {im.es_principal ? <span className="text-base font-extrabold text-green-800">Foto principal</span>
                      : <button type="button" className="min-h-10 text-left text-base font-bold underline" onClick={() => accion(() => g6.admin.fotoPrincipal(im.id_imagen), 'Foto principal cambiada.')}>Hacer principal</button>}
                    <button type="button" className="min-h-10 text-left text-base font-bold text-red-800 underline" onClick={() => window.confirm('¿Quitar esta foto?') && accion(() => g6.admin.borrarFoto(im.id_imagen), 'Foto eliminada.')}>Quitar</button>
                  </div>
                </li>
              ))}
            </ul>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id="foto" onChange={subirFoto} />
            <Boton variante="borde" className="mt-4" disabled={ocupado || fotos.length >= 6} onClick={() => fileRef.current?.click()}>+ Subir una foto</Boton>
          </Seccion>

          <Seccion titulo="Disponibilidad en la tienda">
            <p className="mb-4 text-lg text-stone-700">Un producto solo se ve en la tienda si está <b>aprobado</b>, <b>publicado</b> y con stock mayor a 0.</p>
            <div className="flex flex-wrap gap-3">
              <Boton disabled={ocupado || prod.estado === 'publicado'} onClick={() => accion(() => g6.admin.disponibilidad(id, { estado: 'publicado' }), 'Producto publicado: ya se ve en la tienda.')}>Publicar</Boton>
              <Boton variante="borde" disabled={ocupado || prod.estado === 'oculto'} onClick={() => accion(() => g6.admin.disponibilidad(id, { estado: 'oculto' }), 'Producto oculto de la tienda.')}>Ocultar</Boton>
            </div>
          </Seccion>

          <Seccion titulo="Revisión del producto">
            <p className="mb-4 text-lg text-stone-700">Revise que el texto describa usos tradicionales, sin promesas de curación, y que tenga sus advertencias.</p>
            {prod.revision_estado === 'observada' && prod.observacion_revision && <p className="mb-4 rounded-2xl bg-red-50 p-4 text-lg text-red-900">Observación actual: {prod.observacion_revision}</p>}
            <Campo etiqueta="Observación (obligatoria si lo observa)"><textarea rows={2} maxLength={255} className={entrada} value={obs} onChange={(e) => setObs(e.target.value)} /></Campo>
            <div className="mt-4 flex flex-wrap gap-3">
              <Boton disabled={ocupado || prod.revision_estado === 'aprobada'} onClick={() => accion(() => g6.admin.revisar(id, { revision_estado: 'aprobada' }), 'Producto aprobado.')}>Aprobar</Boton>
              <Boton variante="borde" disabled={ocupado || !obs.trim()} onClick={() => accion(() => g6.admin.revisar(id, { revision_estado: 'observada', observacion: obs }), 'Producto observado.')}>Observar</Boton>
            </div>
          </Seccion>

          <div className="pt-2"><Boton variante="peligro" onClick={borrar}>Eliminar producto</Boton></div>
        </>
      )}
    </div>
  )
}
