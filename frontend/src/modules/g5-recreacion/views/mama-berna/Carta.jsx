import { Plus } from '../../vendor/iconos'
import { TarjetaBloque } from '../../components/shared/Bloques'
import Boton from '../../components/ui/Boton'
import Contador from '../../components/ui/Contador'
import Encabezado, { EnlaceFlecha } from '../../components/ui/Encabezado'
import { portadaDe } from '../../data/galerias'
import { soles } from '../../lib/format'
import { irA } from '../../lib/motion'
import { disponible } from '../../store/ExperienciasContext'

const COLORES = ['rojo', 'maiz', 'muna', 'rojo']

/** Debajo de cada bloque: precio, descripción, anticipación y la acción. */
function DetallePlato({ plato, carrito }) {
  const hay = disponible(plato)
  const cantidad = carrito.cantidadDe(plato.id)
  return (
    <div className="mt-3 text-center">
      <p className="text-lg font-semibold text-acento tabular-nums">
        {soles(plato.precio_referencial)} <span className="text-[0.9375rem] font-normal text-tinta-3">por {plato.unidad_medida}</span>
      </p>
      <p className={`mx-auto mt-2 max-w-md text-tinta-2 ${hay ? '' : 'opacity-55'}`}>{plato.descripcion}</p>
      <p className="mt-2 text-[0.9375rem] text-tinta-3">
        {!hay
          ? 'Agotado hoy'
          : plato.anticipacion_minima_horas > 0
            ? `Encárgalo con ${plato.anticipacion_minima_horas} h de anticipación`
            : 'También se pide en la quinta'}
      </p>
      <div className="mt-4 flex min-h-12 justify-center">
        {hay &&
          (cantidad > 0 ? (
            <Contador
              valor={cantidad}
              min={0}
              etiqueta={plato.titulo}
              alRestar={() => carrito.cambiarCantidad(plato.id, -1)}
              alSumar={() => carrito.cambiarCantidad(plato.id, 1)}
            />
          ) : (
            <Boton onClick={() => carrito.agregar(plato)} aria-label={`Agregar ${plato.titulo} a mi reserva`}>
              <Plus className="size-4" strokeWidth={2.25} />
              Agregar
            </Boton>
          ))}
      </div>
    </div>
  )
}

/** La carta: cada plato es un bloque de color con su foto asomando, como una sede de la referencia. */
export default function Carta({ platos, carrito }) {
  return (
    <section id="carta" className="seccion py-20 sm:py-28">
      <Encabezado
        titulo="La carta del horno"
        bajada="Precios por porción. Lo que encargas sale del horno a la hora en que llegas."
        extra={<EnlaceFlecha onClick={() => irA('reserva')}>Reservar con estos platos</EnlaceFlecha>}
      />
      <ul className="grid gap-x-6 gap-y-16 sm:grid-cols-2">
        {platos.map((plato, i) => {
          const foto = portadaDe(plato.id)
          return (
            <li key={plato.id}>
              <TarjetaBloque
                color={COLORES[i % COLORES.length]}
                foto={foto.url_imagen}
                alt={foto.texto_alternativo}
                etiqueta={plato.titulo}
              >
                <DetallePlato plato={plato} carrito={carrito} />
              </TarjetaBloque>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
