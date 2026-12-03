import { useMemo } from 'react'
import FormularioConsulta from '../../components/shared/FormularioConsulta'
import PastillaFlotante from '../../components/shared/PastillaFlotante'
import PieDePagina from '../../components/shared/PieDePagina'
import { CintaScroll } from '../../components/ui/Animado'
import { EMPRENDEDORES, USUARIO_DON_VIDAL } from '../../data/emprendedores'
import { useCarrito } from '../../hooks/useCarrito'
import { useExperiencias } from '../../store/ExperienciasContext'
import Pedido from './Pedido'
import PresentacionVidal, { Entregas, Maestro } from './PresentacionVidal'
import Productos from './Productos'

const emprendedor = EMPRENDEDORES[USUARIO_DON_VIDAL]

export default function DonVidal() {
  const { catalogo } = useExperiencias()
  const carrito = useCarrito(USUARIO_DON_VIDAL, { ancla: 'pedido', verbo: 'pedido' })

  const { hierbas, artesanias } = useMemo(() => {
    const propios = catalogo.filter(
      (c) => c.usuario_id === USUARIO_DON_VIDAL && c.estado_publicacion === 'publicado',
    )
    return {
      hierbas: propios.filter((c) => c.tipo_item === 'hierba_medicinal'),
      artesanias: propios.filter((c) => c.tipo_item === 'artesania'),
    }
  }, [catalogo])

  return (
    <>
      <PresentacionVidal
        emprendedor={emprendedor}
        verificado_rsu={[...hierbas, ...artesanias].every((p) => p.verificado_rsu)}
      />
      <Entregas emprendedor={emprendedor} />
      <Productos hierbas={hierbas} artesanias={artesanias} carrito={carrito} />
      <CintaScroll
        filas={[
          { texto: 'Muña y chachacoma', clase: 'text-muna' },
          { texto: 'Quishuar tallado', clase: 'text-acento' },
        ]}
      />
      <Maestro emprendedor={emprendedor} />
      <Pedido emprendedor={emprendedor} carrito={carrito} />

      <section id="consultas" className="seccion pb-20 sm:pb-28">
        <div className="grid items-start gap-10 rounded-[1.75rem] bg-crema p-6 sm:p-10 lg:grid-cols-2 lg:gap-12">
          <div className="lg:pr-12">
            <h2 className="text-[clamp(2.5rem,5vw,3.75rem)] text-muna">¿Buscas una hierba o un tallado a medida?</h2>
            <p className="mt-4 text-lg text-tinta-2">
              Escríbele directamente a Don Vidal. Te orienta sobre cómo preparar cada infusión
              tradicional o cómo encargar un tallado en madera a tu medida.
            </p>
            <dl className="mt-8 border-t border-linea text-[0.9375rem]">
              <div className="border-b border-linea py-3">
                <dt className="text-tinta-3">Taller</dt>
                <dd>{emprendedor.direccion}</dd>
              </div>
              <div className="border-b border-linea py-3">
                <dt className="text-tinta-3">Entregas</dt>
                <dd>{emprendedor.horario.replace(/^Entregas de /, 'De ')}</dd>
              </div>
            </dl>
          </div>
          <div>
            <FormularioConsulta
              usuario_id={USUARIO_DON_VIDAL}
              ejemploNombre="Andrea Huamán"
              ejemploMensaje="Quisiera saber qué hierba es buena para después de las comidas, o si puede tallar un plato de madera grande"
              textoBoton="Enviar consulta a Don Vidal"
            />
          </div>
        </div>
      </section>

      <PastillaFlotante carrito={carrito} ancla="pedido" />
      <PieDePagina
        emprendedor={emprendedor}
        lema="Hierbas de altura recolectadas a mano y tallados en quishuar, desde San Jerónimo, Cusco."
      />
    </>
  )
}
