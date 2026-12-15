import { useEffect, useId, useState } from 'react'
import { ArrowLeft, ImagePlus, Trash2 } from '../../vendor/iconos'
import { toast } from '../../vendor/toast'
import Boton from '../../components/ui/Boton'
import Campo from '../../components/ui/Campo'
import Interruptor from '../../components/ui/Interruptor'
import { portadaDe, tieneFoto } from '../../data/galerias'
import { useExperiencias } from '../../store/ExperienciasContext'

export const TIPOS = {
  plato_tipico: { texto: 'Plato', unidad: 'porción', detalle: 'Qué lleva o cómo se sirve' },
  espacio_recreacional: { texto: 'Espacio', unidad: 'espacio', detalle: 'Qué incluye' },
  hierba_medicinal: { texto: 'Hierba', unidad: 'atado', detalle: 'Cómo se prepara' },
  artesania: { texto: 'Artesanía', unidad: 'pieza', detalle: 'Material y medidas' },
}

// Qué puede ofrecer cada tipo de negocio; un negocio nuevo puede cargar de todo.
const TIPOS_POR_OPERACION = {
  reserva_quinta: ['plato_tipico', 'espacio_recreacional'],
  pedido_productos: ['hierba_medicinal', 'artesania'],
}

const desdeItem = (item, tipo) => ({
  tipo_item: item?.tipo_item ?? tipo,
  titulo: item?.titulo ?? '',
  descripcion: item?.descripcion ?? '',
  detalles_adicionales: item?.detalles_adicionales ?? '',
  precio_referencial: item ? String(item.precio_referencial) : '',
  unidad_medida: item?.unidad_medida ?? TIPOS[tipo].unidad,
  disponibilidad_dias: item?.disponibilidad_dias ?? 'Todos los días',
  controla_stock: item?.controla_stock ?? tipo === 'artesania',
  stock_disponible: item?.stock_disponible != null ? String(item.stock_disponible) : '1',
  anticipacion_minima_horas: item?.anticipacion_minima_horas ? String(item.anticipacion_minima_horas) : '0',
  cupo_maximo_personas: item?.cupo_maximo_personas ? String(item.cupo_maximo_personas) : '',
})

const entero = (v) => (v === '' ? null : Number(v))

/** Validación rápida en el navegador; el servidor vuelve a validar todo. */
function validar(d, foto, textoFoto) {
  const e = {}
  if (d.titulo.trim().length < 3) e.titulo = 'Escribe el nombre del producto'
  if (d.descripcion.trim().length < 10) e.descripcion = 'Cuéntalo en una o dos frases'
  if (d.precio_referencial === '' || Number(d.precio_referencial) < 0)
    e.precio_referencial = 'Escribe el precio en soles'
  if (!d.unidad_medida.trim()) e.unidad_medida = 'Por ejemplo: porción, atado, pieza'
  if (d.controla_stock && (d.stock_disponible === '' || Number(d.stock_disponible) < 0))
    e.stock_disponible = 'Cuántas unidades tienes'
  if (foto && textoFoto.trim().length < 5) e.texto_alternativo = 'Describe la foto en pocas palabras'
  return e
}

function Texto({
  etiqueta,
  campo,
  datos,
  errores,
  cambiar,
  ayuda,
  opcional,
  tipo = 'text',
  filas,
  ...resto
}) {
  return (
    <Campo etiqueta={etiqueta} error={errores[campo]} ayuda={ayuda} opcional={opcional}>
      {(props) =>
        filas ? (
          <textarea
            {...props}
            rows={filas}
            value={datos[campo]}
            onChange={(e) => cambiar(campo, e.target.value)}
            className={`${props.className} resize-none py-3`}
            {...resto}
          />
        ) : (
          <input
            {...props}
            type={tipo}
            value={datos[campo]}
            onChange={(e) => cambiar(campo, e.target.value)}
            className={`${props.className} h-13`}
            {...resto}
          />
        )
      }
    </Campo>
  )
}

/** Alta o edición de un producto del emprendedor. Lo nuevo queda en revisión hasta que lo publique la administración. */
export default function FormProducto({ item, tipoOperacion, alTerminar }) {
  const { guardarProducto, subirFoto, borrarProducto } = useExperiencias()
  const permitidos = TIPOS_POR_OPERACION[tipoOperacion] ?? Object.keys(TIPOS)
  const [datos, setDatos] = useState(() => desdeItem(item, permitidos[0]))
  const [errores, setErrores] = useState({})
  const [foto, setFoto] = useState(null)
  const [vistaPrevia, setVistaPrevia] = useState(null)
  const [textoFoto, setTextoFoto] = useState('')
  const [guardando, setGuardando] = useState(false)
  const idFoto = useId()

  useEffect(() => () => vistaPrevia && URL.revokeObjectURL(vistaPrevia), [vistaPrevia])

  const cambiar = (campo, valor) => {
    setDatos((d) => ({ ...d, [campo]: valor }))
    setErrores((e) => ({ ...e, [campo]: undefined }))
  }
  const elegirTipo = (tipo) =>
    setDatos((d) => ({
      ...d,
      tipo_item: tipo,
      unidad_medida: d.unidad_medida === TIPOS[d.tipo_item].unidad ? TIPOS[tipo].unidad : d.unidad_medida,
      controla_stock: tipo === 'artesania',
    }))

  const elegirFoto = (e) => {
    const archivo = e.target.files?.[0]
    if (!archivo) return
    if (archivo.size > 5 * 1024 * 1024) {
      setErrores((x) => ({ ...x, foto: 'La foto pesa más de 5 MB. Elige una más liviana.' }))
      return
    }
    setFoto(archivo)
    setVistaPrevia(URL.createObjectURL(archivo))
    setErrores((x) => ({ ...x, foto: undefined }))
  }

  const tipo = datos.tipo_item
  const esPlato = tipo === 'plato_tipico'
  const esEspacio = tipo === 'espacio_recreacional'

  const enviar = async (e) => {
    e.preventDefault()
    const locales = validar(datos, foto, textoFoto)
    setErrores(locales)
    if (Object.keys(locales).length) return

    const cuerpo = {
      ...datos,
      titulo: datos.titulo.trim(),
      descripcion: datos.descripcion.trim(),
      detalles_adicionales: datos.detalles_adicionales.trim() || null,
      precio_referencial: Number(datos.precio_referencial),
      unidad_medida: datos.unidad_medida.trim(),
      disponibilidad_dias: datos.disponibilidad_dias.trim() || null,
      stock_disponible: datos.controla_stock ? entero(datos.stock_disponible) : null,
      anticipacion_minima_horas: esPlato ? entero(datos.anticipacion_minima_horas) : 0,
      cupo_maximo_personas: esEspacio ? entero(datos.cupo_maximo_personas) : null,
    }
    if (item) delete cuerpo.tipo_item

    setGuardando(true)
    let guardado = null
    try {
      guardado = await guardarProducto(cuerpo, item?.id)
      if (foto) await subirFoto(guardado.id, foto, textoFoto.trim())
      toast.success(item ? 'Cambios guardados' : 'Producto agregado', {
        description: item
          ? undefined
          : 'Queda en revisión. Aparecerá en tu página cuando la administración lo publique.',
      })
      alTerminar()
    } catch (error) {
      const porCampo = Object.fromEntries(Object.entries(error.errores ?? {}).map(([k, v]) => [k, v[0]]))
      setErrores(porCampo)
      // Si el producto se guardó pero la foto no, se pasa a editarlo para reintentar la foto.
      toast.error(guardado ? 'El producto se guardó, pero la foto no' : 'No se pudo guardar', {
        description: error.message,
      })
    } finally {
      setGuardando(false)
    }
  }

  const borrar = async () => {
    if (!window.confirm(`¿Borrar «${item.titulo}»? No se puede deshacer.`)) return
    try {
      await borrarProducto(item.id)
      toast(`Se borró ${item.titulo}`)
      alTerminar()
    } catch (error) {
      toast.error('No se pudo borrar', { description: error.message })
    }
  }

  const fotoActual = item && tieneFoto(item.id) ? portadaDe(item.id) : null

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <button
        type="button"
        onClick={alTerminar}
        className="-ml-1 flex h-11 cursor-pointer items-center gap-2 px-1 text-lg font-medium text-tinta-2 hover:text-carbon"
      >
        <ArrowLeft className="size-5" /> Volver a mi catálogo
      </button>
      <h3 className="font-serif text-[1.75rem] leading-tight">
        {item ? 'Editar producto' : 'Nuevo producto'}
      </h3>

      {!item && permitidos.length > 1 && (
        <fieldset>
          <legend className="mb-1.5 text-[0.9375rem] font-medium">Qué vas a ofrecer</legend>
          <div className="flex flex-wrap gap-2">
            {permitidos.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tipo === t}
                onClick={() => elegirTipo(t)}
                className={`h-11 cursor-pointer rounded-full border-2 px-4 text-[0.9375rem] font-semibold transition-colors ${
                  tipo === t
                    ? 'border-acento bg-acento-suave text-acento-oscuro'
                    : 'border-linea-fuerte bg-hoja text-tinta-2'
                }`}
              >
                {TIPOS[t].texto}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {/* Foto principal */}
      <div>
        <p className="mb-1.5 text-[0.9375rem] font-medium">Foto</p>
        <label
          htmlFor={idFoto}
          className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed p-3 transition-colors hover:bg-crema ${
            errores.foto ? 'border-acento' : 'border-linea-fuerte'
          }`}
        >
          {vistaPrevia || fotoActual ? (
            <img
              src={vistaPrevia ?? fotoActual.url_imagen}
              alt=""
              className="size-20 shrink-0 rounded-xl bg-crema object-cover"
            />
          ) : (
            <span className="grid size-20 shrink-0 place-items-center rounded-xl bg-crema text-tinta-3">
              <ImagePlus className="size-7" />
            </span>
          )}
          <span className="text-[0.9375rem] text-tinta-2">
            {foto ? foto.name : fotoActual ? 'Cambiar foto' : 'Elegir una foto'}
            <span className="block text-sm text-tinta-3">JPG, PNG o WebP, hasta 5 MB</span>
          </span>
        </label>
        <input
          id={idFoto}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={elegirFoto}
          className="sr-only"
        />
        {errores.foto && <p className="mt-1.5 text-[0.9375rem] text-acento-oscuro">{errores.foto}</p>}
      </div>
      {foto && (
        <Campo
          etiqueta="¿Qué se ve en la foto?"
          error={errores.texto_alternativo}
          ayuda="Lo leen quienes no pueden ver la imagen"
        >
          {(props) => (
            <input
              {...props}
              value={textoFoto}
              onChange={(e) => {
                setTextoFoto(e.target.value)
                setErrores((x) => ({ ...x, texto_alternativo: undefined }))
              }}
              placeholder="Plato de lechón con tamal y rocoto relleno"
              className={`${props.className} h-13`}
            />
          )}
        </Campo>
      )}

      <Texto
        etiqueta="Nombre"
        campo="titulo"
        datos={datos}
        errores={errores}
        cambiar={cambiar}
        maxLength={150}
      />
      <Texto
        etiqueta="Descripción"
        campo="descripcion"
        filas={3}
        datos={datos}
        errores={errores}
        cambiar={cambiar}
        maxLength={2000}
      />
      <div className="grid grid-cols-2 gap-4">
        <Texto
          etiqueta="Precio (S/)"
          campo="precio_referencial"
          tipo="number"
          inputMode="decimal"
          min="0"
          step="0.5"
          datos={datos}
          errores={errores}
          cambiar={cambiar}
        />
        <Texto
          etiqueta="Precio por"
          campo="unidad_medida"
          datos={datos}
          errores={errores}
          cambiar={cambiar}
          maxLength={50}
        />
      </div>
      <Texto
        etiqueta={TIPOS[tipo].detalle}
        campo="detalles_adicionales"
        filas={2}
        opcional
        datos={datos}
        errores={errores}
        cambiar={cambiar}
        maxLength={1000}
      />
      {(esPlato || esEspacio) && (
        <Texto
          etiqueta="Días que lo ofreces"
          campo="disponibilidad_dias"
          datos={datos}
          errores={errores}
          cambiar={cambiar}
          maxLength={100}
        />
      )}
      {esPlato && (
        <Texto
          etiqueta="Horas de anticipación para encargarlo"
          campo="anticipacion_minima_horas"
          tipo="number"
          inputMode="numeric"
          min="0"
          ayuda="0 si se puede pedir al llegar"
          datos={datos}
          errores={errores}
          cambiar={cambiar}
        />
      )}
      {esEspacio && (
        <Texto
          etiqueta="Capacidad (personas)"
          campo="cupo_maximo_personas"
          tipo="number"
          inputMode="numeric"
          min="1"
          opcional
          datos={datos}
          errores={errores}
          cambiar={cambiar}
        />
      )}

      <div className="rounded-2xl border border-linea bg-hoja p-4">
        <div className="flex items-center justify-between gap-4">
          <span>
            <span className="block text-lg font-medium">Llevar la cuenta de unidades</span>
            <span className="text-[0.9375rem] text-tinta-2">Para piezas únicas o con pocas unidades</span>
          </span>
          <Interruptor
            tamano="grande"
            activo={datos.controla_stock}
            alCambiar={() => cambiar('controla_stock', !datos.controla_stock)}
            etiqueta="Llevar la cuenta de unidades"
          />
        </div>
        {datos.controla_stock && (
          <div className="mt-4">
            <Texto
              etiqueta="Unidades que tengo"
              campo="stock_disponible"
              tipo="number"
              inputMode="numeric"
              min="0"
              datos={datos}
              errores={errores}
              cambiar={cambiar}
            />
          </div>
        )}
      </div>

      {!item && (
        <p className="text-[0.9375rem] text-tinta-2">
          Al guardarlo queda en revisión. La administración lo publica y verifica el sello RSU.
        </p>
      )}

      <Boton type="submit" tamano="lg" className="w-full" disabled={guardando}>
        {guardando ? 'Guardando…' : item ? 'Guardar cambios' : 'Agregar producto'}
      </Boton>
      {item && (
        <button
          type="button"
          onClick={borrar}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[0.9375rem] font-semibold text-acento-oscuro hover:bg-acento-suave"
        >
          <Trash2 className="size-4" /> Borrar producto
        </button>
      )}
    </form>
  )
}
