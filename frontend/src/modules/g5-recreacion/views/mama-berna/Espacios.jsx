import { Check } from '../../vendor/iconos'
import Boton from '../../components/ui/Boton'
import { Aparecer } from '../../components/ui/Animado'
import Encabezado from '../../components/ui/Encabezado'
import Imagen from '../../components/ui/Imagen'
import { portadaDe } from '../../data/galerias'

/** Los tres espacios como fichas redondeadas: foto, nombre, cupo y "reservar aquí". */
export default function Espacios({ espacios, espacioElegido, alElegir }) {
  return (
    <section id="espacios" className="seccion py-20 sm:py-28">
      <Encabezado titulo="Dónde te sientas" bajada="Tres espacios al aire libre en la misma quinta. Eliges uno al reservar tu mesa." />
      <ul className="grid gap-5 md:grid-cols-3">
        {espacios.map((espacio, i) => {
          const foto = portadaDe(espacio.id)
          const elegido = espacioElegido === espacio.id
          return (
            <Aparecer as="li" key={espacio.id} retraso={0.08 * i} className="flex flex-col rounded-[1.75rem] bg-crema p-3">
              <button
                type="button"
                onClick={() => alElegir(espacio)}
                aria-label={`Reservar en ${espacio.titulo}`}
                className="foto-enlace block cursor-pointer overflow-hidden rounded-[1.25rem]"
              >
                <Imagen src={foto.url_imagen} alt={foto.texto_alternativo} className="aspect-[4/3]" />
              </button>
              <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
                <h3 className="font-serif text-[1.75rem] leading-none">{espacio.titulo}</h3>
                <p className="mt-2 font-semibold text-acento tabular-nums">
                  Hasta {espacio.cupo_maximo_personas} personas
                  {espacio.anticipacion_minima_horas > 0 && `, con ${espacio.anticipacion_minima_horas} h`}
                </p>
                <p className="mt-2 flex-1 text-tinta-2">{espacio.descripcion}</p>
                <div className="mt-5">
                  {elegido ? (
                    <Boton variante="whatsapp" aria-pressed onClick={() => alElegir(espacio)}>
                      <Check className="size-4" strokeWidth={2.5} /> Elegido
                    </Boton>
                  ) : (
                    <Boton onClick={() => alElegir(espacio)}>Reservar aquí</Boton>
                  )}
                </div>
              </div>
            </Aparecer>
          )
        })}
      </ul>
    </section>
  )
}
