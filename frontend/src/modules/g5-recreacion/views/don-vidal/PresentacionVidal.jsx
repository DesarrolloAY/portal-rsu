import { ArrowRight } from '../../vendor/iconos'
import { Ficha, HeroBloque } from '../../components/shared/Bloques'
import Boton from '../../components/ui/Boton'
import { Aparecer } from '../../components/ui/Animado'
import Encabezado from '../../components/ui/Encabezado'
import Imagen from '../../components/ui/Imagen'
import { urlDe } from '../../data/fotos'
import { irA } from '../../lib/motion'
import { SelloRSU } from '../mama-berna/Presentacion'

const FICHA = [
  ['Oficio', 'Más de 40 años recolectando y tallando'],
  ['Técnica', 'Secado a la sombra y tallado manual'],
  ['Comercio', 'Familiar, sin intermediarios'],
]

export default function PresentacionVidal({ emprendedor, verificado_rsu }) {
  return (
    <HeroBloque
      color="muna"
      palabra="Hierbas"
      foto={emprendedor.imagen_portada}
      alt="Matas de muña creciendo silvestres en una quebrada andina"
      migas={['Inicio', 'Don Vidal']}
      titulo="Hierbas de altura y tallados hechos a mano"
      bajada="Don Vidal Uturunco recolecta muña, chachacoma y coca a 3,800 msnm y talla quishuar en San Jerónimo. Te lo entrega en el centro de Cusco y pagas al recibir."
    >
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Boton tamano="lg" onClick={() => irA('hierbas')}>
          <ArrowRight className="size-[18px]" strokeWidth={2.25} />
          Elegir hierbas y tallados
        </Boton>
        <Boton tamano="lg" variante="secundario" onClick={() => irA('entregas')}>
          Ver puntos de entrega
        </Boton>
      </div>
      {verificado_rsu && <SelloRSU className="mt-6" />}
    </HeroBloque>
  )
}

/** Puntos de entrega como fichas de local: nombre, cuándo y un botón al mapa. */
export function Entregas({ emprendedor }) {
  return (
    <section id="entregas" className="seccion py-20 sm:py-28">
      <Encabezado
        titulo="Recíbelo en el centro"
        bajada="Eliges el punto al hacer tu pedido. Entregas de lunes a sábado, de 9:00 AM a 6:00 PM, y pagas al recibir."
      />
      <ul className="grid gap-5 sm:grid-cols-2">
        {emprendedor.puntos_entrega.map((punto, i) => (
          <Aparecer as="li" key={punto} retraso={0.06 * i}>
            <Ficha
              titulo={punto}
              accion={
                <Boton
                  as="a"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${punto}, Cusco`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ArrowRight className="size-4" strokeWidth={2.25} /> Ver en Google Maps
                </Boton>
              }
            >
              <p>Lunes a sábado, de 9:00 AM a 6:00 PM</p>
              <p className="tabular-nums">{emprendedor.telefono_visible}</p>
            </Ficha>
          </Aparecer>
        ))}
      </ul>
    </section>
  )
}

/** Quién es: dos fotos redondeadas y su historia. */
export function Maestro({ emprendedor }) {
  return (
    <section id="maestro" className="seccion py-20 sm:py-28">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Aparecer className="grid grid-cols-[3fr_2fr] items-end gap-4">
          <Imagen
            src={emprendedor.imagen_retrato}
            alt="Laderas verdes del Valle Sur del Cusco bajo un cielo de altura"
            className="aspect-[3/4] rounded-[1.75rem]"
          />
          <Imagen
            src={urlDe('sanJeronimo', 960)}
            alt="Plaza Mayor de San Jerónimo, en Cusco, con sus palmeras"
            className="aspect-square rounded-[1.75rem]"
          />
        </Aparecer>
        <Aparecer retraso={0.1}>
          <h2 className="text-[clamp(2.5rem,5.5vw,4.25rem)] text-muna">Don Vidal sube a cosechar antes del amanecer</h2>
          <div className="mt-6 space-y-4 text-lg text-tinta-2">
            <p>
              Cuando el rocío aún cubre las cumbres, recoge la muña, la chachacoma y el cedrón dejando
              la raíz, para que la mata vuelva a brotar con la siguiente lluvia.
            </p>
            <p>
              En las tardes talla quishuar en San Jerónimo con las herramientas que heredó de su
              abuelo, siguiendo la veta de cada tronco.
            </p>
          </div>
          <dl className="mt-8 grid gap-3 sm:grid-cols-3">
            {FICHA.map(([termino, valor]) => (
              <div key={termino} className="rounded-[1.25rem] bg-crema p-4">
                <dt className="text-sm font-semibold tracking-[0.03em] text-muna uppercase">{termino}</dt>
                <dd className="mt-1">{valor}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-[0.9375rem] text-tinta-3">
            Productos para infusiones aromáticas tradicionales, sin alegaciones médicas.
          </p>
        </Aparecer>
      </div>
    </section>
  )
}
