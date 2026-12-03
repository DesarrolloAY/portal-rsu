import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from '../../vendor/toast'
import FormularioConsulta from '../../components/shared/FormularioConsulta'
import PastillaFlotante from '../../components/shared/PastillaFlotante'
import PieDePagina from '../../components/shared/PieDePagina'
import { CintaScroll } from '../../components/ui/Animado'
import { EMPRENDEDORES, USUARIO_MAMA_BERNA } from '../../data/emprendedores'
import { useCarrito } from '../../hooks/useCarrito'
import { irA } from '../../lib/motion'
import { useExperiencias } from '../../store/ExperienciasContext'
import Carta from './Carta'
import ComoLlegar from './ComoLlegar'
import Espacios from './Espacios'
import Presentacion, { Historia } from './Presentacion'
import Reserva from './Reserva'

const emprendedor = EMPRENDEDORES[USUARIO_MAMA_BERNA]

// Campos de `turismo_solicitudes` que el visitante llena, más el espacio y la modalidad elegidos.
const RESERVA_INICIAL = {
  modalidad: 'mesa',
  fecha_reserva: '',
  hora_llegada: '12:30',
  cantidad_personas: 4,
  espacio_id: '',
  cliente_nombre: '',
  cliente_telefono: '',
  notas_especiales: '',
}

export default function MamaBerna() {
  const { catalogo } = useExperiencias()
  const carrito = useCarrito(USUARIO_MAMA_BERNA, { ancla: 'reserva', verbo: 'reserva' })
  const [reserva, setReserva] = useState(RESERVA_INICIAL)
  const [resaltarEspacio, setResaltarEspacio] = useState(false)
  const temporizador = useRef(null)
  const unidadesPrevias = useRef(carrito.unidades)

  const { espacios, platos } = useMemo(() => {
    const propios = catalogo.filter(
      (c) => c.usuario_id === USUARIO_MAMA_BERNA && c.estado_publicacion === 'publicado',
    )
    return {
      espacios: propios.filter((c) => c.tipo_item === 'espacio_recreacional'),
      platos: propios.filter((c) => c.tipo_item === 'plato_tipico'),
    }
  }, [catalogo])

  useEffect(() => () => clearTimeout(temporizador.current), [])

  // Al elegir el primer plato, la reserva pasa sola de "Solo mesa" a "Mesa y platos".
  useEffect(() => {
    if (unidadesPrevias.current === 0 && carrito.unidades > 0)
      setReserva((r) => (r.modalidad === 'mesa' ? { ...r, modalidad: 'ambos' } : r))
    unidadesPrevias.current = carrito.unidades
  }, [carrito.unidades])

  // Elegir un espacio lo deja listo en el formulario y lleva la vista hasta ahí.
  const elegirEspacio = (espacio) => {
    setReserva((r) => ({ ...r, espacio_id: String(espacio.id), modalidad: r.modalidad === 'platos' ? 'mesa' : r.modalidad }))
    irA('reserva')
    setResaltarEspacio(true)
    clearTimeout(temporizador.current)
    temporizador.current = setTimeout(() => setResaltarEspacio(false), 2600)
    toast.success(espacio.titulo, { description: 'Quedó elegido en tu reserva.' })
  }

  return (
    <>
      <Presentacion verificado_rsu={[...espacios, ...platos].every((p) => p.verificado_rsu)} />
      <Carta platos={platos} carrito={carrito} />
      <Espacios espacios={espacios} espacioElegido={Number(reserva.espacio_id) || null} alElegir={elegirEspacio} />
      <ComoLlegar emprendedor={emprendedor} />
      <CintaScroll
        filas={[
          { texto: 'Lechón al horno', clase: 'text-acento' },
          { texto: 'Cuy de Tipón', clase: 'text-maiz-oscuro' },
        ]}
      />
      <Historia emprendedor={emprendedor} />
      <Reserva
        emprendedor={emprendedor}
          espacios={espacios}
          reserva={reserva}
          setReserva={setReserva}
          carrito={carrito}
          resaltarEspacio={resaltarEspacio}
        />

      <section id="consultas" className="seccion pb-20 sm:pb-28">
        <div className="grid items-start gap-10 rounded-[1.75rem] bg-crema p-6 sm:p-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="text-[clamp(2.5rem,5vw,3.75rem)] text-acento">¿Dudas antes de venir?</h2>
            <p className="mt-4 text-lg text-tinta-2">
              Pregunta si hay sitio este fin de semana, si tienen algo sin carne o si puedes ir con tu
              perro. Te responden por WhatsApp.
            </p>
          </div>
          <FormularioConsulta
            usuario_id={emprendedor.usuario_id}
            ejemploNombre="Lucía Vargas"
            ejemploMensaje="¿Tienen platos para personas que no comen carne? ¿Se puede ir con mascotas?"
            textoBoton="Enviar pregunta"
            compacto
          />
        </div>
      </section>

      <PastillaFlotante carrito={carrito} ancla="reserva" />
      <PieDePagina
        emprendedor={emprendedor}
        lema="Picantería campestre en el Valle Sur, con recetas de tres generaciones e ingredientes de las huertas de Tipón."
      />
    </>
  )
}
