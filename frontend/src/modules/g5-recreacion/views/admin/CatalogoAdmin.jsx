import { useState } from 'react'
import { toast } from '../../vendor/toast'
import Interruptor from '../../components/ui/Interruptor'
import { apiAdmin } from '../../lib/api'
import { soles } from '../../lib/format'
import { Cargando, Selector, Tabla, td, th, Titulo, TIPO_LEGIBLE, useDatos } from './comunes'

const PUBLICACION = [
  ['publicado', 'Publicado'],
  ['borrador', 'Borrador'],
  ['oculto', 'Oculto'],
]

const existencias = (item) => {
  if (!item.en_stock) return 'Agotado'
  if (item.controla_stock) return `${item.stock_disponible ?? 0} en stock`
  return 'Disponible'
}

/** Verificación del sello RSU y estado de publicación de cada ítem de la plataforma. */
export default function CatalogoAdmin({ nombres, alFallar }) {
  const [datos, , setDatos] = useDatos(apiAdmin.catalogo, alFallar)
  const [emprendedor, setEmprendedor] = useState('')
  const [soloSinRsu, setSoloSinRsu] = useState(false)

  if (!datos) return <Cargando />
  const catalogo = datos.catalogo ?? []
  const visibles = catalogo.filter(
    (c) => (!emprendedor || c.usuario_id === Number(emprendedor)) && (!soloSinRsu || !c.verificado_rsu),
  )

  /** Cambia en pantalla al instante y lo confirma con la API; si falla, vuelve atrás. */
  const actualizar = (item, cambios, aviso) => {
    const previo = item
    const poner = (fila) =>
      setDatos((d) => ({ ...d, catalogo: d.catalogo.map((c) => (c.id === fila.id ? fila : c)) }))
    poner({ ...item, ...cambios })
    apiAdmin
      .actualizarItem(item.id, cambios)
      .then(({ item: guardado }) => {
        poner(guardado)
        toast.success(aviso)
      })
      .catch((error) => {
        poner(previo)
        alFallar(error)
      })
  }

  return (
    <>
      <Titulo bajada="El sello «Oferta Verificada RSU» solo aparece en la página cuando todos los ítems publicados de ese emprendedor están verificados. Un ítem oculto o en borrador no se muestra a los visitantes.">
        Catálogo y sello RSU
      </Titulo>

      <div className="mb-5 flex flex-wrap items-end gap-4">
        <Selector
          etiqueta="Emprendedor"
          valor={emprendedor}
          alCambiar={setEmprendedor}
          opciones={[['', 'Todos'], ...Object.entries(nombres)]}
        />
        <label className="flex h-11 cursor-pointer items-center gap-2 text-[0.9375rem] font-medium">
          <input
            type="checkbox"
            checked={soloSinRsu}
            onChange={(e) => setSoloSinRsu(e.target.checked)}
            className="size-5 accent-[var(--color-acento)]"
          />
          Solo sin sello RSU
        </label>
        <p className="ml-auto text-[0.9375rem] text-tinta-2 tabular-nums">
          {visibles.length} de {catalogo.length} ítems
        </p>
      </div>

      <Tabla etiqueta="Catálogo de la plataforma">
        <thead>
          <tr>
            <th className={th}>Ítem</th>
            <th className={th}>Emprendedor</th>
            <th className={`${th} text-right`}>Precio</th>
            <th className={th}>Existencias</th>
            <th className={th}>Sello RSU</th>
            <th className={th}>Publicación</th>
          </tr>
        </thead>
        <tbody>
          {visibles.map((item) => {
            const foto = item.galerias?.find((g) => g.es_portada) ?? item.galerias?.[0]
            return (
              <tr key={item.id}>
                <td className={td}>
                  <div className="flex items-center gap-3">
                    {foto ? (
                      <img
                        src={foto.url_imagen}
                        alt=""
                        loading="lazy"
                        className="size-12 shrink-0 rounded-lg bg-crema object-cover"
                      />
                    ) : (
                      <span className="size-12 shrink-0 rounded-lg bg-crema" />
                    )}
                    <span>
                      <span className="block font-semibold">{item.titulo}</span>
                      <span className="text-sm text-tinta-2">{TIPO_LEGIBLE[item.tipo_item]}</span>
                    </span>
                  </div>
                </td>
                <td className={td}>{nombres[item.usuario_id] ?? `#${item.usuario_id}`}</td>
                <td className={`${td} text-right tabular-nums`}>{soles(item.precio_referencial)}</td>
                <td className={`${td} ${item.en_stock ? '' : 'text-tinta-3'}`}>{existencias(item)}</td>
                <td className={td}>
                  <div className="flex items-center gap-3">
                    <Interruptor
                      activo={item.verificado_rsu}
                      etiqueta={`Sello RSU verificado para ${item.titulo}`}
                      alCambiar={() =>
                        actualizar(
                          item,
                          { verificado_rsu: !item.verificado_rsu },
                          item.verificado_rsu
                            ? `Se quitó el sello a ${item.titulo}`
                            : `${item.titulo} quedó verificado`,
                        )
                      }
                    />
                    <span className={item.verificado_rsu ? 'text-bosque' : 'text-tinta-3'}>
                      {item.verificado_rsu ? 'Verificado' : 'Sin verificar'}
                    </span>
                  </div>
                </td>
                <td className={td}>
                  <select
                    value={item.estado_publicacion}
                    aria-label={`Publicación de ${item.titulo}`}
                    onChange={(e) =>
                      actualizar(
                        item,
                        { estado_publicacion: e.target.value },
                        `${item.titulo}: ${PUBLICACION.find(([v]) => v === e.target.value)[1].toLowerCase()}`,
                      )
                    }
                    className="h-10 cursor-pointer rounded-lg border border-linea-fuerte bg-hoja px-2 outline-none focus:border-acento focus:ring-3 focus:ring-acento/12"
                  >
                    {PUBLICACION.map(([v, t]) => (
                      <option key={v} value={v}>
                        {t}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            )
          })}
          {!visibles.length && (
            <tr>
              <td colSpan={6} className={`${td} py-10 text-center text-tinta-2`}>
                No hay ítems con estos filtros.
              </td>
            </tr>
          )}
        </tbody>
      </Tabla>
    </>
  )
}
