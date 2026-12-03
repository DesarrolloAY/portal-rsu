import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Aviso, Campo, Cargando, claseBoton, claseBotonSec, claseInput, Estado } from '../../components/ui'
import { archivoADataUrl, g2Admin } from '../../services/api'

const VACIO = {
  id_emprendedor: '',
  id_categoria: '',
  nombre: '',
  descripcion: '',
  porcion: '',
  precio: '',
  disponible_hoy: true,
  anticipacion_horas: 0,
}

/** /gastronomia/admin/platos/nuevo y /gastronomia/admin/platos/:id */
export default function PlatoForm() {
  const { id } = useParams()
  const esNuevo = !id
  const navegar = useNavigate()

  const [form, setForm] = useState(VACIO)
  const [plato, setPlato] = useState(null)
  const [ingSel, setIngSel] = useState([])
  const [catalogos, setCatalogos] = useState({ emprendedores: [], categorias: [], ingredientes: [] })
  const [fotosNuevas, setFotosNuevas] = useState([]) // solo al crear: [{src, alt}]
  const [nuevoIng, setNuevoIng] = useState({ nombre: '', es_alergeno: false })
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState({ tipo: 'ok', texto: '' })

  useEffect(() => {
    let vivo = true
    Promise.all([g2Admin.emprendedores(), g2Admin.categorias(), g2Admin.ingredientes(), esNuevo ? null : g2Admin.plato(id)])
      .then(([emprendedores, categorias, ingredientes, p]) => {
        if (!vivo) return
        setCatalogos({ emprendedores, categorias, ingredientes })
        if (p) {
          setPlato(p)
          setForm({
            id_emprendedor: p.id_emprendedor,
            id_categoria: p.id_categoria ?? '',
            nombre: p.nombre,
            descripcion: p.descripcion ?? '',
            porcion: p.porcion ?? '',
            precio: p.precio,
            disponible_hoy: Boolean(p.disponible_hoy),
            anticipacion_horas: p.anticipacion_horas,
          })
          setIngSel(p.ingredientes.map((i) => i.id_ingrediente))
        }
      })
      .catch((e) => vivo && setMensaje({ tipo: 'error', texto: e.message }))
      .finally(() => vivo && setCargando(false))
    return () => {
      vivo = false
    }
  }, [id, esNuevo])

  const set = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const guardar = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setErrores({})
    setMensaje({ tipo: 'ok', texto: '' })
    const body = {
      ...form,
      id_emprendedor: Number(form.id_emprendedor),
      id_categoria: form.id_categoria ? Number(form.id_categoria) : null,
      precio: Number(form.precio),
      anticipacion_horas: Number(form.anticipacion_horas) || 0,
      ingredientes: ingSel,
    }
    try {
      if (esNuevo) {
        const creado = await g2Admin.crearPlato({ ...body, imagenes: fotosNuevas })
        navegar(`/gastronomia/admin/platos/${creado.id_plato}`, { replace: true })
      } else {
        const p = await g2Admin.editarPlato(id, body)
        setPlato((anterior) => ({ ...anterior, ...p }))
        setMensaje({ tipo: 'ok', texto: 'Cambios guardados.' })
      }
    } catch (err) {
      setErrores(err.errors || {})
      setMensaje({ tipo: 'error', texto: err.message })
    } finally {
      setGuardando(false)
    }
  }

  const elegirFotos = async (e) => {
    const archivos = [...e.target.files]
    e.target.value = ''
    try {
      for (const archivo of archivos) {
        const src = await archivoADataUrl(archivo)
        if (esNuevo) {
          setFotosNuevas((f) => [...f, { src, alt: form.nombre || 'Foto del plato' }].slice(0, 6))
        } else {
          const img = await g2Admin.subirFoto(id, { src, alt: form.nombre })
          setPlato((p) => ({ ...p, imagenes: [...p.imagenes.map((i) => (img.es_principal ? { ...i, es_principal: false } : i)), img] }))
        }
      }
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message })
    }
  }

  const accionFoto = async (promesa) => {
    try {
      const imagenes = await promesa
      setPlato((p) => ({ ...p, imagenes }))
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message })
    }
  }

  const cambiarEstado = async (estado) => {
    try {
      const p = await g2Admin.estadoPlato(id, { estado })
      setPlato((ant) => ({ ...ant, estado: p.estado }))
      setMensaje({ tipo: 'ok', texto: `Estado: ${p.estado}.` })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message })
    }
  }

  const borrar = async () => {
    if (!window.confirm(`¿Eliminar “${plato.nombre}”? Esta acción no se puede deshacer.`)) return
    try {
      await g2Admin.borrarPlato(id)
      navegar('/gastronomia/admin/platos', { replace: true })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message })
    }
  }

  const agregarIngrediente = async () => {
    if (nuevoIng.nombre.trim().length < 2) return
    try {
      const ing = await g2Admin.crearIngrediente(nuevoIng)
      setCatalogos((c) => ({
        ...c,
        ingredientes: c.ingredientes.some((i) => i.id_ingrediente === ing.id_ingrediente)
          ? c.ingredientes
          : [...c.ingredientes, ing].sort((a, b) => a.nombre.localeCompare(b.nombre)),
      }))
      setIngSel((s) => (s.includes(ing.id_ingrediente) ? s : [...s, ing.id_ingrediente]))
      setNuevoIng({ nombre: '', es_alergeno: false })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message })
    }
  }

  if (cargando) return <Cargando />

  const err = (c) => errores[c]?.[0]
  const fotos = esNuevo ? fotosNuevas.map((f, i) => ({ id_imagen: i, url_imagen: f.src, es_principal: i === 0 })) : plato?.imagenes || []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold">{esNuevo ? 'Nuevo plato' : `Editar: ${plato?.nombre}`}</h2>
        {!esNuevo && plato && (
          <div className="flex flex-wrap items-center gap-2">
            <Estado valor={plato.estado} />
            {plato.estado !== 'publicado' && <button type="button" className="rounded-xl bg-green-700 px-4 py-2 font-bold text-white" onClick={() => cambiarEstado('publicado')}>Publicar</button>}
            {plato.estado !== 'agotado' && <button type="button" className={claseBotonSec} onClick={() => cambiarEstado('agotado')}>Marcar agotado</button>}
            {plato.estado !== 'oculto' && <button type="button" className={claseBotonSec} onClick={() => cambiarEstado('oculto')}>Ocultar</button>}
            {plato.tiene_pedidos ? (
              <span className="text-sm text-stone-500">Tiene pedidos: no se puede borrar.</span>
            ) : (
              <button type="button" className="rounded-xl px-4 py-2 font-bold text-red-700 ring-1 ring-red-200 hover:bg-red-50" onClick={borrar}>Eliminar</button>
            )}
          </div>
        )}
      </div>

      <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>

      <form onSubmit={guardar} className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-stone-200">
          <div className="grid gap-4 md:grid-cols-2">
            <Campo etiqueta="Cocinera o cocinero *" error={err('id_emprendedor')}>
              <select required className={claseInput} value={form.id_emprendedor} onChange={set('id_emprendedor')}>
                <option value="">Elige...</option>
                {catalogos.emprendedores.map((e) => (
                  <option key={e.id_emprendedor} value={e.id_emprendedor}>{e.codigo} · {e.nombre_emprendimiento}</option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Categoría" error={err('id_categoria')}>
              <select className={claseInput} value={form.id_categoria} onChange={set('id_categoria')}>
                <option value="">Sin categoría</option>
                {catalogos.categorias.map((c) => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}
              </select>
            </Campo>
          </div>
          <Campo etiqueta="Nombre del plato *" error={err('nombre')}>
            <input required minLength={3} maxLength={150} className={claseInput} value={form.nombre} onChange={set('nombre')} placeholder="Ej.: Chiri uchu" />
          </Campo>
          <Campo etiqueta="Descripción" ayuda="Cuenta cómo se prepara o qué lo hace especial." error={err('descripcion')}>
            <textarea rows={4} maxLength={2000} className={claseInput} value={form.descripcion} onChange={set('descripcion')} />
          </Campo>
          <div className="grid gap-4 md:grid-cols-3">
            <Campo etiqueta="Precio (S/) *" error={err('precio')}>
              <input required type="number" min="0" max="9999" step="0.10" className={claseInput} value={form.precio} onChange={set('precio')} />
            </Campo>
            <Campo etiqueta="Porción" error={err('porcion')}>
              <input maxLength={60} className={claseInput} value={form.porcion} onChange={set('porcion')} placeholder="1 plato, 6 unidades..." />
            </Campo>
            <Campo etiqueta="Anticipación (horas)" error={err('anticipacion_horas')}>
              <input type="number" min="0" max="720" className={claseInput} value={form.anticipacion_horas} onChange={set('anticipacion_horas')} />
            </Campo>
          </div>
          <label className="flex items-center gap-2 font-bold">
            <input type="checkbox" className="h-5 w-5" checked={form.disponible_hoy} onChange={set('disponible_hoy')} />
            Disponible hoy (si no, se vende por encargo)
          </label>

          <fieldset>
            <legend className="mb-2 font-bold">Ingredientes</legend>
            <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">
              {catalogos.ingredientes.map((i) => {
                const activo = ingSel.includes(i.id_ingrediente)
                return (
                  <button
                    key={i.id_ingrediente}
                    type="button"
                    aria-pressed={activo}
                    onClick={() => setIngSel((s) => (activo ? s.filter((x) => x !== i.id_ingrediente) : [...s, i.id_ingrediente]))}
                    className={`rounded-full px-3 py-1 text-sm font-semibold ring-1 ${activo ? 'bg-terracota-700 text-white ring-terracota-700' : 'bg-white ring-stone-300'}`}
                  >
                    {i.nombre}{i.es_alergeno ? ' · alérgeno' : ''}
                  </button>
                )
              })}
              {!catalogos.ingredientes.length && <span className="text-stone-500">Aún no hay ingredientes. Agrega el primero.</span>}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="g2-ing">Nuevo ingrediente</label>
              <input id="g2-ing" className={`${claseInput} max-w-60`} placeholder="Nuevo ingrediente" value={nuevoIng.nombre} onChange={(e) => setNuevoIng((n) => ({ ...n, nombre: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), agregarIngrediente())} />
              <label className="flex items-center gap-1 text-sm font-semibold">
                <input type="checkbox" className="h-4 w-4" checked={nuevoIng.es_alergeno} onChange={(e) => setNuevoIng((n) => ({ ...n, es_alergeno: e.target.checked }))} /> Alérgeno
              </label>
              <button type="button" className={claseBotonSec} onClick={agregarIngrediente}>Agregar</button>
            </div>
          </fieldset>

          <button className={claseBoton} disabled={guardando}>{guardando ? 'Guardando...' : esNuevo ? 'Crear plato' : 'Guardar cambios'}</button>
        </div>

        <aside className="space-y-3 rounded-3xl bg-white p-5 ring-1 ring-stone-200">
          <h3 className="text-lg font-extrabold">Fotos ({fotos.length}/6)</h3>
          <p className="text-sm text-stone-500">JPG, PNG o WEBP de hasta 4 MB. Se necesita al menos una para publicar.</p>
          <div className="grid grid-cols-2 gap-2">
            {fotos.map((f) => (
              <figure key={f.id_imagen} className={`relative overflow-hidden rounded-xl ring-2 ${f.es_principal ? 'ring-maiz-500' : 'ring-transparent'}`}>
                <img src={f.url_imagen} alt="" className="aspect-[4/3] w-full object-cover" />
                {f.es_principal && <figcaption className="absolute left-1 top-1 rounded bg-maiz-400 px-1.5 text-xs font-bold">Principal</figcaption>}
                <div className="flex justify-between bg-white/90 p-1 text-xs font-bold">
                  {esNuevo ? (
                    <button type="button" className="text-red-700" onClick={() => setFotosNuevas((fs) => fs.filter((_, i) => i !== f.id_imagen))}>Quitar</button>
                  ) : (
                    <>
                      {!f.es_principal ? <button type="button" onClick={() => accionFoto(g2Admin.fotoPrincipal(id, f.id_imagen))}>Principal</button> : <span />}
                      <button type="button" className="text-red-700" onClick={() => accionFoto(g2Admin.borrarFoto(id, f.id_imagen))}>Quitar</button>
                    </>
                  )}
                </div>
              </figure>
            ))}
          </div>
          {fotos.length < 6 && (
            <label className={`${claseBotonSec} block cursor-pointer text-center`}>
              + Agregar foto
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={elegirFotos} />
            </label>
          )}
        </aside>
      </form>
    </div>
  )
}
