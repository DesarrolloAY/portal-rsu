import { AnimatePresence, motion } from '../../vendor/motion'
import { Bell, Plus } from '../../vendor/iconos'
import { TarjetaBloque } from '../../components/shared/Bloques'
import Boton from '../../components/ui/Boton'
import { Aparecer } from '../../components/ui/Animado'
import Contador from '../../components/ui/Contador'
import Encabezado, { EnlaceFlecha } from '../../components/ui/Encabezado'
import Imagen from '../../components/ui/Imagen'
import { SELLO_HIERBA } from '../../data/catalogo'
import { portadaDe } from '../../data/galerias'
import { soles } from '../../lib/format'
import { EASE_SALIDA, irA } from '../../lib/motion'
import { disponible, topeDe } from '../../store/ExperienciasContext'

const COLORES = ['muna', 'maiz', 'rojo']

/** Acción de cada producto: avísame (agotado), selector de unidades (ya en el pedido) o agregar. */
function Accion({ item, carrito, hay }) {
  const enPedido = carrito.cantidadDe(item.id)
  if (!hay)
    return (
      <Boton variante="secundario" onClick={() => irA('consultas')}>
        <Bell className="size-4" strokeWidth={2} />
        Avísame cuando haya
      </Boton>
    )
  if (enPedido > 0)
    return (
      <Contador
        valor={enPedido}
        min={0}
        max={topeDe(item)}
        etiqueta={item.titulo}
        alRestar={() => carrito.cambiarCantidad(item.id, -1)}
        alSumar={() => carrito.cambiarCantidad(item.id, 1)}
      />
    )
  return (
    <Boton onClick={() => carrito.agregar(item)} aria-label={`Agregar ${item.titulo} a mi pedido`}>
      <Plus className="size-4" strokeWidth={2.25} />
      Agregar
    </Boton>
  )
}

/** Estado del producto con el texto exacto pedido, que cambia en vivo con el panel. */
function Estado({ hay, texto, className = '' }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.p
        key={hay ? 'hay' : 'agotado'}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18, ease: EASE_SALIDA }}
        className={`inline-flex items-center gap-2 text-[0.9375rem] font-semibold before:size-2 before:rounded-full before:bg-current ${
          hay ? 'text-bosque' : 'text-tinta-3'
        } ${className}`}
      >
        {hay ? texto : 'Agotado temporalmente'}
      </motion.p>
    </AnimatePresence>
  )
}

export default function Productos({ hierbas, artesanias, carrito }) {
  return (
    <>
      <section id="hierbas" className="seccion py-20 sm:py-28">
        <Encabezado
          titulo="Hierbas para mate y cocina"
          bajada="Secadas a la sombra para que guarden su aroma. Cada una trae cómo se prepara."
          extra={<EnlaceFlecha onClick={() => irA('pedido')}>Ver mi pedido</EnlaceFlecha>}
        />
        <ul className="grid gap-x-6 gap-y-16 md:grid-cols-3">
          {hierbas.map((item, i) => {
            const foto = portadaDe(item.id)
            const hay = disponible(item)
            return (
              <li key={item.id}>
                <TarjetaBloque
                  color={COLORES[i % COLORES.length]}
                  foto={foto.url_imagen}
                  alt={foto.texto_alternativo}
                  etiqueta={item.titulo}
                  aspecto="aspect-[5/4]"
                >
                  <div className="mt-3 text-center">
                    <Estado hay={hay} texto={SELLO_HIERBA[item.id] ?? 'Disponible'} />
                    <p className="mt-1 text-lg font-semibold text-acento tabular-nums">
                      {soles(item.precio_referencial)} <span className="text-[0.9375rem] font-normal text-tinta-3">por {item.unidad_medida}</span>
                    </p>
                    <p className="mt-2 text-tinta-2">{item.descripcion}</p>
                    {item.detalles_adicionales && (
                      <p className="mt-2 text-[0.9375rem] text-tinta-3">Cómo se prepara: {item.detalles_adicionales}</p>
                    )}
                    <div className="mt-4 flex min-h-12 justify-center">
                      <Accion item={item} carrito={carrito} hay={hay} />
                    </div>
                  </div>
                </TarjetaBloque>
              </li>
            )
          })}
        </ul>
      </section>

      <section id="artesanias" className="seccion py-20 sm:py-28">
        <Encabezado
          titulo="Tallados y tejidos"
          bajada="Una pieza de cada uno, en madera curada al sol y lana teñida en casa. Cuando se vende, Don Vidal talla otra."
        />
        <ul className="grid gap-5 md:grid-cols-3">
          {artesanias.map((item, i) => {
            const foto = portadaDe(item.id)
            const hay = disponible(item)
            return (
              <Aparecer as="li" key={item.id} retraso={0.08 * i} className="flex flex-col rounded-[1.75rem] bg-crema p-3">
                <div className="foto-enlace overflow-hidden rounded-[1.25rem]">
                  <Imagen
                    src={foto.url_imagen}
                    alt={foto.texto_alternativo}
                    className={`aspect-[4/5] transition-opacity duration-300 ${hay ? '' : 'opacity-55'}`}
                  />
                </div>
                <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
                  <Estado hay={hay} texto="Pieza Única - En Stock" />
                  <h3 className="mt-2 font-serif text-[1.75rem] leading-none">{item.titulo}</h3>
                  <p className="mt-2 text-lg font-semibold text-acento tabular-nums">
                    {soles(item.precio_referencial)} <span className="text-[0.9375rem] font-normal text-tinta-3">por {item.unidad_medida}</span>
                  </p>
                  <p className="mt-2 flex-1 text-tinta-2">{item.descripcion}</p>
                  {item.detalles_adicionales && <p className="mt-2 text-[0.9375rem] text-tinta-3">{item.detalles_adicionales}</p>}
                  <div className="mt-5 flex min-h-12 items-center">
                    <Accion item={item} carrito={carrito} hay={hay} />
                  </div>
                </div>
              </Aparecer>
            )
          })}
        </ul>
      </section>
    </>
  )
}
