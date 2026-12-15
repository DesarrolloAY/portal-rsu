import { ArrowRight } from '../../vendor/iconos'
import { Ficha } from '../../components/shared/Bloques'
import Boton from '../../components/ui/Boton'
import { Aparecer } from '../../components/ui/Animado'
import Encabezado from '../../components/ui/Encabezado'

/** Cómo llegar, como la página de una sede: el mapa grande y redondeado, y fichas debajo. */
export default function ComoLlegar({ emprendedor }) {
  const { lat, lon } = emprendedor.coordenadas
  const margen = 0.012
  const caja = [lon - margen, lat - margen * 0.6, lon + margen, lat + margen * 0.6].join(',')
  const mapa = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`

  return (
    <section id="como-llegar" className="seccion py-20 sm:py-28">
      <Encabezado titulo="Encuéntranos en Tipón" bajada="A unos 40 minutos del centro de Cusco por la carretera al Valle Sur." />

      <Aparecer className="overflow-hidden rounded-[1.75rem] bg-crema">
        <iframe
          title="Mapa de Tipón con la ubicación de la quinta"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${caja}&layer=mapnik&marker=${lat},${lon}`}
          loading="lazy"
          className="block h-80 w-full border-0 sepia-[0.35] sm:h-[26rem]"
        />
      </Aparecer>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Aparecer>
          <Ficha
            titulo="Carretera a Tipón, Km 21"
            accion={
              <Boton as="a" href={mapa} target="_blank" rel="noreferrer">
                <ArrowRight className="size-4" strokeWidth={2.25} /> Ir con Google Maps
              </Boton>
            }
          >
            <p>Oropesa, Cusco. Bajas en el paradero Tipón y subes 5 minutos hacia los andenes.</p>
            <p className="mt-2">Estacionamiento gratis y vigilado dentro de la quinta.</p>
          </Ficha>
        </Aparecer>
        <Aparecer retraso={0.08}>
          <Ficha titulo="Horario" accion={<p className="text-[0.9375rem] text-tinta-3">Grupos de más de 10: reserva con 48 horas.</p>}>
            <dl className="space-y-1 tabular-nums">
              <div className="flex justify-between gap-4"><dt>Sábado y domingo</dt><dd>11:30 AM a 5:30 PM</dd></div>
              <div className="flex justify-between gap-4"><dt>Feriados</dt><dd>11:30 AM a 5:30 PM</dd></div>
              <div className="flex justify-between gap-4"><dt>Lunes a viernes</dt><dd>Cerrado</dd></div>
              <div className="flex justify-between gap-4 pt-2"><dt>Teléfono</dt><dd>{emprendedor.telefono_visible}</dd></div>
            </dl>
          </Ficha>
        </Aparecer>
      </div>
    </section>
  )
}
