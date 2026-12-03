import { ArrowRight, ShieldCheck } from '../../vendor/iconos'
import { HeroBloque } from '../../components/shared/Bloques'
import Boton from '../../components/ui/Boton'
import { Aparecer } from '../../components/ui/Animado'
import Imagen from '../../components/ui/Imagen'
import { urlDe } from '../../data/fotos'
import { irA } from '../../lib/motion'

// Reglas de la quinta, tal como las conoce el visitante.
const REGLAS = [
  ['Atendemos', 'Sábados, domingos y feriados'],
  ['Grupos grandes', 'De 10 a 30 personas en mesas largas'],
  ['Reserva anticipada', '48 horas antes, para hornear fresco'],
]

/** Sello pedido por el programa RSU, en texto sobrio. */
export function SelloRSU({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-bosque ${className}`}>
      <ShieldCheck className="size-[18px]" strokeWidth={2} /> Oferta Verificada RSU
    </span>
  )
}

export default function Presentacion({ verificado_rsu }) {
  return (
    <HeroBloque
      color="rojo"
      palabra="Tipón"
      foto={urlDe('chiriuchu', 1280)}
      alt="Plato de chiriuchu con cuy, gallina, torreja, cochayuyo y rocoto"
      migas={['Inicio', 'Mama Berna']}
      titulo="Lechón y cuy al horno de barro"
      bajada="Quinta Mama Berna: mesas al aire libre frente a los andenes de Tipón, sábados, domingos y feriados. Reserva tu mesa, encarga tus platos o las dos cosas."
    >
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Boton tamano="lg" onClick={() => irA('reserva')}>
          <ArrowRight className="size-[18px]" strokeWidth={2.25} />
          Reservar mesa o platos
        </Boton>
        <Boton tamano="lg" variante="secundario" onClick={() => irA('carta')}>
          Ver la carta
        </Boton>
      </div>
      {verificado_rsu && <SelloRSU className="mt-6" />}
    </HeroBloque>
  )
}

/** La historia: foto redondeada del fogón y el texto al lado. */
export function Historia({ emprendedor }) {
  return (
    <section id="la-quinta" className="seccion py-20 sm:py-28">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-12">
        <Aparecer>
          <Imagen
            src={emprendedor.imagen_retrato}
            alt="Fogón de leña y ollas de barro en una cocina tradicional cusqueña"
            className="aspect-[4/3] w-full rounded-[1.75rem] lg:aspect-[4/5]"
          />
        </Aparecer>
        <Aparecer retraso={0.1}>
          <h2 className="text-[clamp(2.5rem,5.5vw,4.25rem)] text-acento">Epifania enciende el horno desde 1978</h2>
          <div className="mt-6 space-y-4 text-lg text-tinta-2">
            <p>
              Cada fin de semana prende de madrugada los hornos de barro con leña de eucalipto, para
              que el lechón salga con la piel crujiente y el cuy en su punto.
            </p>
            <p>
              El huacatay, los rocotos y los choclos vienen de las huertas de Tipón. Aquí no hay
              turnos: las familias se quedan a la sobremesa el tiempo que quieran.
            </p>
          </div>
          <dl className="mt-8 grid gap-3 sm:grid-cols-3">
            {REGLAS.map(([termino, valor]) => (
              <div key={termino} className="rounded-[1.25rem] bg-crema p-4">
                <dt className="text-sm font-semibold tracking-[0.03em] text-acento uppercase">{termino}</dt>
                <dd className="mt-1">{valor}</dd>
              </div>
            ))}
          </dl>
        </Aparecer>
      </div>
    </section>
  )
}
