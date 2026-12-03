import { useState } from 'react'
import { AnimatePresence, motion } from '../../vendor/motion'
import { CheckCircle2, MessageCircle, Send } from '../../vendor/iconos'
import { toast } from '../../vendor/toast'
import Boton from '../ui/Boton'
import Campo, { CampoTelefono } from '../ui/Campo'
import { EMPRENDEDORES } from '../../data/emprendedores'
import { telefonoValido } from '../../lib/format'
import { EASE_SALIDA } from '../../lib/motion'
import { enlaceWhatsApp, mensajeConsulta } from '../../lib/whatsapp'
import { useExperiencias } from '../../store/ExperienciasContext'

const VACIO = { remitente_nombre: '', remitente_telefono: '', mensaje_consulta: '' }

/** Bloque de dudas rápidas: crea una fila de `turismo_consultas` y confirma el envío. */
export default function FormularioConsulta({ usuario_id, ejemploNombre, ejemploMensaje, textoBoton, compacto = false }) {
  const emprendedor = EMPRENDEDORES[usuario_id]
  const { registrarConsulta } = useExperiencias()
  const [consulta, setConsulta] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [enviada, setEnviada] = useState(null)

  const cambiar = (campo) => (valor) => {
    setConsulta((c) => ({ ...c, [campo]: valor }))
    setErrores((e) => ({ ...e, [campo]: undefined }))
  }

  const enviar = (e) => {
    e.preventDefault()
    const nuevos = {}
    if (consulta.remitente_nombre.trim().length < 3) nuevos.remitente_nombre = 'Escribe tu nombre'
    if (!telefonoValido(consulta.remitente_telefono))
      nuevos.remitente_telefono = 'Celular de 9 dígitos que empiece en 9'
    if (consulta.mensaje_consulta.trim().length < 10)
      nuevos.mensaje_consulta = 'Cuéntanos tu duda con un poco más de detalle'
    setErrores(nuevos)
    if (Object.keys(nuevos).length) return

    const fila = { ...consulta, emprendedor_usuario_id: usuario_id }
    registrarConsulta(fila)
    setEnviada(fila)
    setConsulta(VACIO)
    toast.success('Consulta enviada', {
      description: `${emprendedor.nombre_corto} ya la tiene en su bandeja.`,
    })
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {enviada ? (
        <motion.div
          key="confirmacion"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE_SALIDA }}
          className="flex h-full flex-col items-start justify-center gap-3 py-4"
          role="status"
        >
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.06 }}
            className="text-bosque"
          >
            <CheckCircle2 className="size-6" strokeWidth={1.75} />
          </motion.span>
          <h3 className="font-serif text-2xl">Tu consulta llegó a {emprendedor.nombre_corto}</h3>
          <p className="text-tinta-2">
            Gracias, {enviada.remitente_nombre.split(' ')[0]}. Te responderá al{' '}
            <span className="font-medium text-carbon tabular-nums">+51 {enviada.remitente_telefono}</span>.
            Si tienes apuro, envíala también por WhatsApp
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Boton
              as="a"
              variante="whatsapp"
              href={enlaceWhatsApp(emprendedor.whatsapp, mensajeConsulta({ consulta: enviada, emprendedor }))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-[18px]" strokeWidth={1.75} />
              Enviar por WhatsApp
            </Boton>
            <Boton variante="secundario" onClick={() => setEnviada(null)}>
              Hacer otra consulta
            </Boton>
          </div>
        </motion.div>
      ) : (
        <motion.form
          key="formulario"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onSubmit={enviar}
          noValidate
          className={`grid gap-4 ${compacto ? "" : "sm:grid-cols-2"}`}
        >
          <Campo etiqueta="Tu nombre" error={errores.remitente_nombre}>
            {({ className, ...a11y }) => (
              <input
                {...a11y}
                type="text"
                autoComplete="name"
                placeholder={ejemploNombre}
                value={consulta.remitente_nombre}
                onChange={(e) => cambiar('remitente_nombre')(e.target.value)}
                className={`${className} h-12`}
              />
            )}
          </Campo>
          <CampoTelefono
            etiqueta="Tu celular (WhatsApp)"
            error={errores.remitente_telefono}
            valor={consulta.remitente_telefono}
            alCambiar={cambiar('remitente_telefono')}
          />
          <Campo etiqueta="Tu pregunta o consulta" error={errores.mensaje_consulta} className="sm:col-span-2">
            {({ className, ...a11y }) => (
              <textarea
                {...a11y}
                rows={3}
                placeholder={ejemploMensaje}
                value={consulta.mensaje_consulta}
                onChange={(e) => cambiar('mensaje_consulta')(e.target.value)}
                className={`${className} resize-none py-3`}
              />
            )}
          </Campo>
          <Boton type="submit" className={compacto ? "" : "sm:col-span-2 sm:justify-self-start"}>
            <Send className="size-[18px]" strokeWidth={1.75} />
            {textoBoton}
          </Boton>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
