import { useState } from 'react'
import { Campo } from './comunes'
import { g5, subirFoto, TIPOS } from '../lib'

const nuevo = (idEmprendedor) => ({
  id_emprendedor: idEmprendedor ?? '',
  tipo_item: 'plato_tipico',
  titulo: '',
  descripcion: '',
  detalles_adicionales: '',
  precio_referencial: '',
  unidad_medida: 'porción',
  disponibilidad_dias: 'Todos los días',
  controla_stock: false,
  stock_disponible: '',
  anticipacion_minima_horas: 0,
  cupo_maximo_personas: '',
})

/** Crear o editar un ítem del catálogo, con su foto principal. */
export default function FormItem({ item, datos, base, esAdmin, alGuardar, alCerrar }) {
  const [f, setF] = useState(() => (item ? { ...nuevo(), ...item, detalles_adicionales: item.detalles_adicionales ?? '', stock_disponible: item.stock_disponible ?? '', cupo_maximo_personas: item.cupo_maximo_personas ?? '' } : nuevo(datos.emprendedores.length === 1 ? datos.emprendedores[0].id_emprendedor : '')))
  const [foto, setFoto] = useState(null)
  const [alt, setAlt] = useState(item?.galerias?.[0]?.texto_alternativo ?? '')
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)
  const poner = (c) => (e) => setF((x) => ({ ...x, [c]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function guardar(e) {
    e.preventDefault()
    setGuardando(true)
    setErrores({})
    const cuerpo = {
      tipo_item: f.tipo_item,
      titulo: f.titulo,
      descripcion: f.descripcion,
      detalles_adicionales: f.detalles_adicionales || null,
      precio_referencial: Number(f.precio_referencial || 0),
      unidad_medida: f.unidad_medida,
      disponibilidad_dias: f.disponibilidad_dias || null,
      controla_stock: f.controla_stock,
      stock_disponible: f.controla_stock ? Number(f.stock_disponible || 0) : null,
      anticipacion_minima_horas: Number(f.anticipacion_minima_horas || 0),
      cupo_maximo_personas: f.cupo_maximo_personas ? Number(f.cupo_maximo_personas) : null,
    }
    if (!item && esAdmin) cuerpo.id_emprendedor = Number(f.id_emprendedor)
    try {
      let r = await g5(item ? `${base}/items/${item.id_catalogo}` : `${base}/items`, { method: item ? 'PATCH' : 'POST', body: cuerpo })
      if (foto) r = await subirFoto(base, r.item.id_catalogo, foto, alt)
      alGuardar(r.item, !item)
    } catch (err) {
      setErrores({ ...Object.fromEntries(Object.entries(err.errors ?? {}).map(([k, v]) => [k, v[0]])), general: err.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={guardar} noValidate className="g5-tarjeta grid gap-4 p-6 sm:grid-cols-2" aria-label={item ? `Editar ${item.titulo}` : 'Nuevo producto'}>
      <h2 className="font-display text-2xl sm:col-span-2">{item ? `Editar ${item.titulo}` : 'Nuevo producto'}</h2>
      {!item && esAdmin && (
        <Campo etiqueta="Emprendedor" id="g5-i-emp" error={errores.id_emprendedor}>
          <select id="g5-i-emp" className="g5-campo" value={f.id_emprendedor} onChange={poner('id_emprendedor')}>
            <option value="">Elige</option>
            {datos.emprendedores.map((e) => <option key={e.id_emprendedor} value={e.id_emprendedor}>{e.nombre_emprendimiento}</option>)}
          </select>
        </Campo>
      )}
      <Campo etiqueta="Tipo" id="g5-i-tipo" error={errores.tipo_item}>
        <select id="g5-i-tipo" className="g5-campo" value={f.tipo_item} onChange={poner('tipo_item')}>
          {Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </Campo>
      <Campo etiqueta="Nombre" id="g5-i-titulo" error={errores.titulo}>
        <input id="g5-i-titulo" className="g5-campo" value={f.titulo} onChange={poner('titulo')} />
      </Campo>
      <div className="sm:col-span-2">
        <Campo etiqueta="Descripción" id="g5-i-desc" error={errores.descripcion}>
          <textarea id="g5-i-desc" rows="3" className="g5-campo" value={f.descripcion} onChange={poner('descripcion')} />
        </Campo>
      </div>
      <Campo etiqueta="Precio (S/)" id="g5-i-precio" error={errores.precio_referencial}>
        <input id="g5-i-precio" type="number" min="0" step="0.5" className="g5-campo" value={f.precio_referencial} onChange={poner('precio_referencial')} />
      </Campo>
      <Campo etiqueta="Unidad" id="g5-i-unidad" error={errores.unidad_medida} ayuda="Ej.: porción, atado, pieza, mesa">
        <input id="g5-i-unidad" className="g5-campo" value={f.unidad_medida} onChange={poner('unidad_medida')} />
      </Campo>
      <Campo etiqueta="Días disponibles" id="g5-i-dias" error={errores.disponibilidad_dias}>
        <input id="g5-i-dias" className="g5-campo" value={f.disponibilidad_dias} onChange={poner('disponibilidad_dias')} />
      </Campo>
      <Campo etiqueta="Horas de anticipación" id="g5-i-antic" error={errores.anticipacion_minima_horas}>
        <input id="g5-i-antic" type="number" min="0" max="168" className="g5-campo" value={f.anticipacion_minima_horas} onChange={poner('anticipacion_minima_horas')} />
      </Campo>
      {f.tipo_item === 'espacio_recreacional' && (
        <Campo etiqueta="Capacidad (personas)" id="g5-i-cupo" error={errores.cupo_maximo_personas}>
          <input id="g5-i-cupo" type="number" min="1" className="g5-campo" value={f.cupo_maximo_personas} onChange={poner('cupo_maximo_personas')} />
        </Campo>
      )}
      <div className="flex flex-wrap items-end gap-4 sm:col-span-2">
        <label className="flex min-h-11 items-center gap-2 font-semibold">
          <input type="checkbox" className="size-5" checked={f.controla_stock} onChange={poner('controla_stock')} />
          Llevar la cuenta de unidades
        </label>
        {f.controla_stock && (
          <Campo etiqueta="Unidades" id="g5-i-stock" error={errores.stock_disponible}>
            <input id="g5-i-stock" type="number" min="0" className="g5-campo !w-32" value={f.stock_disponible} onChange={poner('stock_disponible')} />
          </Campo>
        )}
      </div>
      <Campo etiqueta="Foto principal" id="g5-i-foto" error={errores.foto} ayuda="JPG, PNG o WebP de al menos 400 × 300 px, hasta 5 MB.">
        <input id="g5-i-foto" type="file" accept="image/jpeg,image/png,image/webp" className="g5-campo" onChange={(e) => setFoto(e.target.files?.[0] ?? null)} />
      </Campo>
      {foto && (
        <Campo etiqueta="¿Qué se ve en la foto?" id="g5-i-alt" error={errores.texto_alternativo}>
          <input id="g5-i-alt" className="g5-campo" value={alt} onChange={(e) => setAlt(e.target.value)} />
        </Campo>
      )}
      {!item && <p className="g5-tinta-2 sm:col-span-2">Se guarda como borrador. La administración del bloque lo revisa y lo publica.</p>}
      {errores.general && <p className="g5-error sm:col-span-2" role="alert">{errores.general}</p>}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="submit" className="g5-boton" disabled={guardando}>{guardando ? 'Guardando...' : item ? 'Guardar cambios' : 'Crear producto'}</button>
        <button type="button" className="g5-boton-sec" onClick={alCerrar}>Cancelar</button>
      </div>
    </form>
  )
}
