import { useRef, useState } from 'react'
import { AnimatePresence, motion } from '../../vendor/motion'
import { MessageCircle } from '../../vendor/iconos'
import { toast } from '../../vendor/toast'
import Comanda, { TotalComanda } from '../../components/shared/Comanda'
import ConfirmacionWhatsApp from '../../components/shared/ConfirmacionWhatsApp'
import LineaCarrito from '../../components/shared/LineaCarrito'
import Boton from '../../components/ui/Boton'
import Campo, { CampoTelefono } from '../../components/ui/Campo'
import Encabezado from '../../components/ui/Encabezado'
import NumeroAnimado from '../../components/ui/NumeroAnimado'
import { soles, telefonoValido } from '../../lib/format'
import { irA, tactil, enfocarPrimerError } from '../../lib/motion'
import { enlaceWhatsApp, mensajePedido } from '../../lib/whatsapp'
import { useExperiencias } from '../../store/ExperienciasContext'

const PEDIDO_INICIAL = { cliente_nombre: '', cliente_telefono: '', lugar_entrega: '' }

export default function Pedido({ emprendedor, carrito }) {
  const { catalogo, registrarSolicitud } = useExperiencias()
  const [pedido, setPedido] = useState(PEDIDO_INICIAL)
  const [errores, setErrores] = useState({})
  const [confirmacion, setConfirmacion] = useState(null)
  const ultima = useRef(null)
  if (confirmacion) ultima.current = confirmacion
  const vista = confirmacion ?? ultima.current

  const cambiar = (campo) => (valor) => {
    setPedido((p) => ({ ...p, [campo]: valor }))
    setErrores((e) => ({ ...e, [campo]: undefined }))
  }

  const revisar = () => {
    const e = {}
    if (carrito.lineas.length === 0) e.carrito = 'Agrega al menos un producto a tu pedido'
    if (pedido.cliente_nombre.trim().length < 3) e.cliente_nombre = 'Escribe tu nombre y apellido'
    if (!telefonoValido(pedido.cliente_telefono)) e.cliente_telefono = 'Celular de 9 dígitos que empiece en 9'
    if (pedido.lugar_entrega.trim().length < 5) e.lugar_entrega = 'Indica dónde te gustaría recibirlo en Cusco'
    setErrores(e)
    if (Object.keys(e).length) {
      toast.error('Tu pedido aún no está completo', { description: Object.values(e)[0] })
      if (e.carrito) irA('hierbas')
      else enfocarPrimerError('pedido')
      return
    }
    // Un pedido no lleva fecha ni hora: el lugar de entrega viaja en `notas_especiales`.
    const solicitud = {
      emprendedor_usuario_id: emprendedor.usuario_id,
      tipo_operacion: emprendedor.tipo_operacion,
      cliente_nombre: pedido.cliente_nombre.trim(),
      cliente_telefono: pedido.cliente_telefono,
      fecha_reserva: null,
      hora_llegada: null,
      cantidad_personas: null,
      notas_especiales: pedido.lugar_entrega.trim(),
      monto_total_estimado: carrito.monto_total_estimado,
    }
    const detalles = carrito.lineas.map(({ catalogo_id, cantidad, precio_unitario_historico }) => ({
      catalogo_id,
      cantidad,
      precio_unitario_historico,
    }))
    setConfirmacion({
      solicitud,
      detalles,
      lineas: carrito.lineas,
      mensaje: mensajePedido({ solicitud, detalles, catalogo, emprendedor }),
    })
  }

  const enviar = () => {
    registrarSolicitud(confirmacion.solicitud, confirmacion.detalles)
    setConfirmacion(null)
    setPedido((p) => ({ ...p, lugar_entrega: '' }))
    toast.success('Pedido registrado', {
      description: 'Termina de enviarlo en WhatsApp. Don Vidal coordinará la entrega contigo.',
    })
  }

  return (
    <section id="pedido" className="py-20 sm:py-28">
      <div className="seccion">
      <Encabezado
        titulo="Haz tu pedido a Don Vidal"
        bajada="Sin pagos en línea. Te escribe por WhatsApp para acordar el punto y la hora, y pagas al recibir."
      />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        {/* ── Nota de pedido viva ── */}
        <div className="lg:sticky lg:top-36">
          <Comanda
            titulo="Nota de pedido"
            encabezado={`${carrito.unidades} ${carrito.unidades === 1 ? 'unidad' : 'unidades'}`}
            pie={
              <TotalComanda etiqueta="Total a pagar">
                <NumeroAnimado valor={carrito.monto_total_estimado} formato={soles} />
              </TotalComanda>
            }
          >
            <ul className="py-1">
              <AnimatePresence mode="popLayout" initial={false}>
                {carrito.lineas.map((linea) => (
                  <LineaCarrito key={linea.catalogo_id} linea={linea} alCambiar={carrito.cambiarCantidad} />
                ))}
                {carrito.lineas.length === 0 && (
                  <motion.li
                    key="vacio"
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    className="py-5"
                  >
                    <p className={`text-[0.9375rem] ${errores.carrito ? 'text-acento-oscuro' : 'text-tinta-2'}`}>
                      Tu canasta está vacía. Elige hierbas o una pieza tallada y aparecerán aquí al instante.
                    </p>
                    <button
                      type="button"
                      onClick={() => irA('hierbas')}
                      className="mt-2 -ml-1 h-11 cursor-pointer rounded-lg px-1 text-[0.9375rem] font-medium text-acento-oscuro underline decoration-acento/40 underline-offset-4 transition-colors hover:decoration-acento"
                    >
                      Ver hierbas y artesanías
                    </button>
                  </motion.li>
                )}
              </AnimatePresence>
            </ul>
          </Comanda>
          <p className="mt-6 text-[0.9375rem] text-tinta-2">Precios referenciales directos del productor</p>
        </div>

        {/* ── Datos de entrega ── */}
        <div className="rounded-[1.75rem] bg-crema p-5 sm:p-8">
          <h3 className="mb-6 font-serif text-[1.75rem] leading-tight">Datos de coordinación</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo etiqueta="Nombre completo" error={errores.cliente_nombre}>
              {({ className, ...a11y }) => (
                <input
                  {...a11y}
                  type="text"
                  autoComplete="name"
                  placeholder="Carmen Huanca"
                  value={pedido.cliente_nombre}
                  onChange={(e) => cambiar('cliente_nombre')(e.target.value)}
                  className={`${className} h-12`}
                />
              )}
            </Campo>
            <CampoTelefono
              etiqueta="Celular con WhatsApp"
              error={errores.cliente_telefono}
              valor={pedido.cliente_telefono}
              alCambiar={cambiar('cliente_telefono')}
            />
            <Campo
              etiqueta="Lugar o punto de encuentro en Cusco para la entrega"
              error={errores.lugar_entrega}
              className="sm:col-span-2"
            >
              {({ className, ...a11y }) => (
                <textarea
                  {...a11y}
                  rows={2}
                  placeholder="Plaza San Francisco o San Pedro, el sábado por la mañana"
                  value={pedido.lugar_entrega}
                  onChange={(e) => cambiar('lugar_entrega')(e.target.value)}
                  className={`${className} resize-none py-3`}
                />
              )}
            </Campo>
            <div className="-mt-1 flex flex-wrap gap-2 sm:col-span-2">
              {emprendedor.puntos_entrega.map((punto) => {
                const elegido = pedido.lugar_entrega === punto
                return (
                  <motion.button
                    key={punto}
                    type="button"
                    {...tactil}
                    onClick={() => cambiar('lugar_entrega')(punto)}
                    aria-pressed={elegido}
                    className={`h-10 cursor-pointer rounded-full border px-4 text-[0.9375rem] transition-colors duration-150 ${
                      elegido
                        ? 'border-acento bg-acento-suave text-acento-oscuro'
                        : 'border-linea-fuerte bg-hoja text-tinta-2 hover:bg-crema hover:text-carbon'
                    }`}
                  >
                    {punto}
                  </motion.button>
                )
              })}
            </div>
          </div>

          <p className="mt-6 border-t border-linea pt-5 text-[0.9375rem] text-tinta-2">
            <span className="font-medium text-carbon">Pago contra entrega.</span> Pagas en efectivo,
            Yape o Plin al recibir tus productos. Don Vidal no te pedirá adelantos por mensaje.
          </p>

          <Boton variante="whatsapp" tamano="lg" onClick={revisar} className="mt-6 w-full">
            <MessageCircle className="size-[18px] shrink-0" strokeWidth={1.75} />
            Enviar pedido a Don Vidal
          </Boton>
        </div>
      </div>

      <ConfirmacionWhatsApp
        abierto={Boolean(confirmacion)}
        alCerrar={() => setConfirmacion(null)}
        alEnviar={enviar}
        titulo="Revisa tu pedido"
        subtitulo="Así llegará a Don Vidal. Nada se envía hasta que lo confirmes en WhatsApp"
        destinatario={emprendedor.nombre_corto}
        datos={
          vista
            ? [
                { etiqueta: 'A nombre de', valor: vista.solicitud.cliente_nombre },
                { etiqueta: 'Celular', valor: `+51 ${vista.solicitud.cliente_telefono}` },
                { etiqueta: 'Entrega', valor: vista.solicitud.notas_especiales },
                { etiqueta: 'Pago', valor: 'Contra entrega (efectivo, Yape o Plin)' },
              ]
            : []
        }
        lineas={vista?.lineas}
        total={vista?.solicitud.monto_total_estimado}
        etiquetaTotal="Total a pagar contra entrega"
        mensaje={vista?.mensaje}
        enlace={vista ? enlaceWhatsApp(emprendedor.whatsapp, vista.mensaje) : undefined}
      />
      </div>
    </section>
  )
}
