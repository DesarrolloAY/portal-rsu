import { useState } from 'react'
import { Filtros, Vacio } from './comunes'
import FormItem from './FormItem'
import { disponible, g5, portada, quedanPocas, soles, TIPOS } from '../lib'

const PUBLICACION = { publicado: 'Publicado', borrador: 'Borrador', oculto: 'Oculto' }

export default function PanelCatalogo({ datos, setDatos, base, esAdmin, avisar }) {
  const [filtro, setFiltro] = useState('todos')
  const [editando, setEditando] = useState(null) // null | 'nuevo' | item

  const reemplazar = (item) =>
    setDatos((d) => ({
      ...d,
      catalogo: d.catalogo.some((c) => c.id_catalogo === item.id_catalogo)
        ? d.catalogo.map((c) => (c.id_catalogo === item.id_catalogo ? item : c))
        : [...d.catalogo, item],
    }))

  async function pedir(ruta, body, texto) {
    try {
      const r = await g5(`${base}${ruta}`, { method: 'PATCH', body })
      reemplazar(r.item)
      if (texto) avisar(texto)
    } catch (e) {
      avisar(e.message, true)
    }
  }

  async function borrar(item) {
    if (!window.confirm(`¿Borrar «${item.titulo}»? No se puede deshacer.`)) return
    try {
      await g5(`${base}/items/${item.id_catalogo}`, { method: 'DELETE' })
      setDatos((d) => ({ ...d, catalogo: d.catalogo.filter((c) => c.id_catalogo !== item.id_catalogo) }))
      avisar(`Borraste ${item.titulo}`)
    } catch (e) {
      avisar(e.message, true)
    }
  }

  if (editando) {
    return (
      <FormItem
        item={editando === 'nuevo' ? null : editando}
        datos={datos}
        base={base}
        esAdmin={esAdmin}
        alCerrar={() => setEditando(null)}
        alGuardar={(item, creado) => {
          reemplazar(item)
          setEditando(null)
          avisar(creado ? `Creaste ${item.titulo} como borrador` : `Guardaste ${item.titulo}`)
        }}
      />
    )
  }

  const filtros = {
    todos: () => true,
    borrador: (i) => i.estado_publicacion === 'borrador',
    agotados: (i) => !disponible(i),
    sin_rsu: (i) => i.estado_publicacion === 'publicado' && !i.verificado_rsu,
  }
  const lista = datos.catalogo.filter(filtros[filtro])

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Filtros
          etiqueta="Filtrar catálogo"
          valor={filtro}
          alCambiar={setFiltro}
          opciones={[
            { id: 'todos', texto: 'Todos', cantidad: datos.catalogo.length },
            { id: 'borrador', texto: 'Borradores', cantidad: datos.catalogo.filter(filtros.borrador).length },
            { id: 'agotados', texto: 'Agotados', cantidad: datos.catalogo.filter(filtros.agotados).length },
            ...(esAdmin ? [{ id: 'sin_rsu', texto: 'Sin sello RSU', cantidad: datos.catalogo.filter(filtros.sin_rsu).length }] : []),
          ]}
        />
        <button type="button" className="g5-boton mb-6" onClick={() => setEditando('nuevo')}>Nuevo producto</button>
      </div>
      {lista.length ? (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {lista.map((item) => {
            const foto = portada(item)
            const hay = disponible(item)
            const emp = datos.emprendedores.find((e) => e.id_emprendedor === item.id_emprendedor)
            return (
              <li key={item.id_catalogo} className="g5-tarjeta flex flex-col overflow-hidden">
                {foto ? <img src={foto.url_imagen} alt={foto.texto_alternativo} loading="lazy" className={`aspect-[16/10] w-full object-cover ${hay ? '' : 'grayscale'}`} /> : <div className="aspect-[16/10] bg-[var(--g5-bosque-suave)]" aria-hidden="true" />}
                <div className="flex flex-1 flex-col p-5">
                  <p className="g5-tinta-2 text-sm font-semibold">
                    {TIPOS[item.tipo_item]} · {PUBLICACION[item.estado_publicacion]}{esAdmin && emp && ` · ${emp.codigo}`}
                  </p>
                  <h3 className="mt-1 text-xl font-bold">{item.titulo}</h3>
                  <p className="tabular-nums">{soles(item.precio_referencial)} por {item.unidad_medida}</p>
                  <p className={hay ? 'g5-estado-si mt-1' : 'g5-estado-no mt-1'}>
                    {!hay ? 'Agotado temporalmente' : item.controla_stock ? `${item.stock_disponible} disponibles${quedanPocas(item) ? ' · quedan pocas' : ''}` : 'Disponible'}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <label className="flex min-h-11 items-center gap-2 font-semibold">
                      <input type="checkbox" className="size-5" checked={!!item.en_stock} onChange={(e) => pedir(`/items/${item.id_catalogo}/stock`, { en_stock: e.target.checked })} />
                      Se puede pedir
                    </label>
                    {item.controla_stock && (
                      <label className="flex items-center gap-2">
                        <span className="sr-only">Unidades de {item.titulo}</span>
                        <input
                          type="number"
                          min="0"
                          defaultValue={item.stock_disponible ?? 0}
                          key={item.stock_disponible}
                          className="g5-campo !w-24"
                          onBlur={(e) => Number(e.target.value) !== item.stock_disponible && pedir(`/items/${item.id_catalogo}/stock`, { stock_disponible: Number(e.target.value) }, 'Unidades actualizadas')}
                        />
                      </label>
                    )}
                  </div>

                  {esAdmin && (
                    <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[var(--g5-linea)] pt-3">
                      <select
                        aria-label={`Publicación de ${item.titulo}`}
                        className="g5-campo !w-auto"
                        value={item.estado_publicacion}
                        onChange={(e) => pedir(`/items/${item.id_catalogo}/publicacion`, { estado_publicacion: e.target.value }, `${item.titulo}: ${PUBLICACION[e.target.value].toLowerCase()}`)}
                      >
                        {Object.entries(PUBLICACION).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                      <label className="flex min-h-11 items-center gap-2 font-semibold">
                        <input type="checkbox" className="size-5" checked={!!item.verificado_rsu} onChange={(e) => pedir(`/items/${item.id_catalogo}/publicacion`, { verificado_rsu: e.target.checked })} />
                        Verificado RSU
                      </label>
                    </div>
                  )}

                  <div className="mt-auto flex gap-3 pt-4">
                    <button type="button" className="g5-boton-sec flex-1" onClick={() => setEditando(item)}>Editar</button>
                    <button type="button" className="g5-boton-sec" onClick={() => borrar(item)}>Borrar</button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <Vacio texto="No hay productos con este filtro." />
      )}
    </>
  )
}
