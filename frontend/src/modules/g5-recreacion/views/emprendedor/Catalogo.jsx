import { useState } from 'react'
import { Pencil, Plus } from '../../vendor/iconos'
import { toast } from '../../vendor/toast'
import Boton from '../../components/ui/Boton'
import Contador from '../../components/ui/Contador'
import Interruptor from '../../components/ui/Interruptor'
import { portadaDe } from '../../data/galerias'
import { soles } from '../../lib/format'
import { disponible, useExperiencias } from '../../store/ExperienciasContext'
import FormProducto from './FormProducto'
import { Filtros, Titulo, Vacio } from './comunes'

const TIPO_LEGIBLE = {
  plato_tipico: 'Platos',
  espacio_recreacional: 'Espacios',
  hierba_medicinal: 'Hierbas',
  artesania: 'Artesanías',
}

const PUBLICACION = {
  borrador: { texto: 'En revisión', nota: 'La administración lo revisa antes de publicarlo.' },
  oculto: { texto: 'Oculto', nota: 'La administración lo ocultó de tu página.' },
}

export const POCAS_UNIDADES = 2
export const quedanPocas = (item) =>
  item.controla_stock && disponible(item) && (item.stock_disponible ?? 0) <= POCAS_UNIDADES

function FilaCatalogo({ item, alEditar }) {
  const { alternarStock, ajustarStock } = useExperiencias()
  const hay = disponible(item)
  const publicacion = PUBLICACION[item.estado_publicacion]

  const alternar = () => {
    alternarStock(item.id)
    if (hay) toast(`${item.titulo} quedó como agotado`)
    else toast.success(`${item.titulo} vuelve a estar disponible`)
  }

  return (
    <li
      className={`flex flex-col rounded-[1.25rem] border border-linea bg-hoja p-5 ${hay ? '' : 'bg-hoja/60'}`}
    >
      {publicacion && (
        <p className="mb-3 rounded-lg bg-crema px-3 py-2 text-[0.9375rem] text-aviso">
          <span className="font-semibold">{publicacion.texto}.</span> {publicacion.nota}
        </p>
      )}
      <div className="flex items-center gap-4">
        <img
          src={portadaDe(item.id).url_imagen}
          alt=""
          loading="lazy"
          className={`size-16 shrink-0 rounded-xl bg-crema object-cover ${hay ? '' : 'grayscale'}`}
        />
        <div className="min-w-0 flex-1">
          <p className="text-lg leading-snug font-semibold">{item.titulo}</p>
          <p className="mt-0.5 text-[0.9375rem] text-tinta-2 tabular-nums">
            {soles(item.precio_referencial)} por {item.unidad_medida}
          </p>
          <p
            className={`mt-0.5 text-[0.9375rem] font-semibold ${
              !hay ? 'text-tinta-3' : quedanPocas(item) ? 'text-aviso' : 'text-bosque'
            }`}
          >
            {!hay ? 'Agotado' : quedanPocas(item) ? `Quedan ${item.stock_disponible}` : 'Disponible'}
          </p>
        </div>
        <Interruptor
          tamano="grande"
          activo={hay}
          alCambiar={alternar}
          etiqueta={`${item.titulo}: ${hay ? 'marcar como agotado' : 'marcar como disponible'}`}
        />
      </div>
      {item.controla_stock && (
        <div className="mt-4 flex items-center justify-between border-t border-linea pt-4">
          <span className="text-[1.0625rem] text-tinta-2">Unidades que tengo</span>
          <Contador
            valor={item.stock_disponible ?? 0}
            min={0}
            max={99}
            etiqueta={`stock de ${item.titulo}`}
            alRestar={() => ajustarStock(item.id, -1)}
            alSumar={() => ajustarStock(item.id, 1)}
          />
        </div>
      )}
      {alEditar && (
        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() => alEditar(item)}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-linea-fuerte text-[0.9375rem] font-semibold text-carbon transition-colors hover:bg-crema"
          >
            <Pencil className="size-4" aria-hidden="true" /> Editar producto
          </button>
        </div>
      )}
    </li>
  )
}

export default function Catalogo({ items, puedeEditar, tipoOperacion }) {
  // null = lista; 'nuevo' = alta; un ítem = edición.
  const [editando, setEditando] = useState(null)
  const [filtro, setFiltro] = useState('todos')

  if (editando) {
    return (
      <div className="max-w-2xl">
        <FormProducto
          key={editando === 'nuevo' ? 'nuevo' : editando.id}
          item={editando === 'nuevo' ? null : editando}
          tipoOperacion={tipoOperacion}
          alTerminar={() => setEditando(null)}
        />
      </div>
    )
  }

  const filtros = {
    todos: () => true,
    disponibles: (i) => disponible(i),
    agotados: (i) => !disponible(i),
    revision: (i) => Boolean(PUBLICACION[i.estado_publicacion]),
  }
  const visibles = items.filter(filtros[filtro])
  const grupos = Object.keys(TIPO_LEGIBLE)
    .map((tipo) => ({ tipo, items: visibles.filter((c) => c.tipo_item === tipo) }))
    .filter((g) => g.items.length)
  const enRevision = items.filter(filtros.revision).length

  return (
    <>
      <Titulo
        bajada="Apaga lo que se terminó: tu página lo muestra como agotado al instante."
        accion={
          puedeEditar && (
            <Boton tamano="md" onClick={() => setEditando('nuevo')}>
              <Plus className="size-5" strokeWidth={2.25} /> Agregar producto
            </Boton>
          )
        }
      >
        Mi catálogo
      </Titulo>
      {items.length > 0 && (
        <Filtros
          etiqueta="Filtrar catálogo"
          valor={filtro}
          alCambiar={setFiltro}
          opciones={[
            { id: 'todos', texto: 'Todo', cantidad: items.length },
            { id: 'disponibles', texto: 'Disponibles', cantidad: items.filter(filtros.disponibles).length },
            { id: 'agotados', texto: 'Agotados', cantidad: items.filter(filtros.agotados).length },
            ...(enRevision ? [{ id: 'revision', texto: 'En revisión', cantidad: enRevision }] : []),
          ]}
        />
      )}
      {!items.length && <Vacio texto="Todavía no tienes productos. Agrega el primero." />}
      {items.length > 0 && !grupos.length && <Vacio texto="No hay productos con este filtro." />}
      <div className="space-y-10">
        {grupos.map(({ tipo, items: delGrupo }) => (
          <section key={tipo} aria-labelledby={`grupo-${tipo}`}>
            <h2 id={`grupo-${tipo}`} className="mb-4 text-[1.75rem] text-carbon">
              {TIPO_LEGIBLE[tipo]}
            </h2>
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {delGrupo.map((item) => (
                <FilaCatalogo key={item.id} item={item} alEditar={puedeEditar ? setEditando : undefined} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
