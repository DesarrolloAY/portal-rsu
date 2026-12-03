import { useEffect, useState } from 'react'
import { api } from '../../core/api/client'

const FAQS_INICIALES = [
  {
    id_pregunta: 'compra',
    pregunta: '¿Cómo compro en el portal?',
    respuesta: 'Agrega productos al carrito, revisa el resumen y presiona "Enviar pedido por WhatsApp". Te pediremos iniciar sesión solo en ese momento. El pedido llega directo al WhatsApp del emprendedor.',
  },
  {
    id_pregunta: 'pago',
    pregunta: '¿Cómo pago mi pedido?',
    respuesta: 'El portal no cobra ni guarda datos de tarjetas. El pago (Yape, Plin, transferencia o efectivo) y el comprobante se acuerdan directamente con el emprendedor por WhatsApp.',
  },
  {
    id_pregunta: 'cuenta',
    pregunta: '¿Necesito una cuenta para ver los productos?',
    respuesta: 'No. Puedes navegar todo el portal sin registrarte. Solo pedimos iniciar sesión para enviar un pedido o dejar un comentario.',
  },
  {
    id_pregunta: 'seguridad',
    pregunta: '¿Los juguetes son aptos para bebés?',
    respuesta: 'Revisa la edad recomendada y las advertencias de cada producto. Los que tienen piezas pequeñas no son aptos para menores de 3 años.',
  },
]

const construirEnlaceWhatsApp = (telefono, mensaje) => {
  const numero = String(telefono || '').replace(/\D/g, '').slice(-9)
  return numero ? `https://wa.me/51${numero}?text=${encodeURIComponent(mensaje)}` : ''
}

export default function PreguntasFrecuentes({ configuracion }) {
  const [faqs, setFaqs] = useState([])
  const [nombreModulo, setNombreModulo] = useState('')
  const [telefonoSoporte, setTelefonoSoporte] = useState('')
  const [cargando, setCargando] = useState(true)
  const [sinConexion, setSinConexion] = useState(false)
  const [abiertaId, setAbiertaId] = useState(null)

  useEffect(() => {
    const control = new AbortController()
    api('/core/faqs?bloque=munecas-juguetes', { signal: control.signal })
      .then((datos) => {
        setFaqs(datos.faqs || [])
        setNombreModulo(datos.bloque?.nombre_comercial || '')
        setTelefonoSoporte(datos.bloque?.whatsapp_soporte || '')
      })
      .catch((e) => {
        if (e.name !== 'AbortError') {
          setFaqs(FAQS_INICIALES)
          setSinConexion(true)
        }
      })
      .finally(() => {
        if (!control.signal.aborted) setCargando(false)
      })

    return () => control.abort()
  }, [])

  const telefono = telefonoSoporte || configuracion?.whatsapp_soporte || import.meta.env.VITE_SOPORTE_WHATSAPP
  const nombre = nombreModulo || configuracion?.nombre_comercial || 'equipo de Muñecas, Juguetes y Peluches'
  const enlace = construirEnlaceWhatsApp(telefono, `Hola, equipo de ${nombre}. Tengo una consulta sobre el módulo.`)

  return (
    <section aria-labelledby="titulo-faq-g3" className="mb-10 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200 md:p-8">
      <h2 id="titulo-faq-g3" className="font-display text-2xl font-extrabold">Preguntas frecuentes</h2>
      <p className="mt-1 text-stone-600">Respuestas publicadas para este módulo.</p>

      {cargando && <p className="mt-4 text-stone-600">Cargando preguntas...</p>}
      {sinConexion && (
        <p role="status" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          No hay conexión con el servidor. Mostramos respuestas generales del portal; las preguntas administradas pueden no estar actualizadas.
        </p>
      )}
      {!cargando && faqs.length === 0 && (
        <p className="mt-4 text-stone-600">Aún no hay preguntas publicadas.</p>
      )}

      <ul className="mt-4 space-y-2">
        {faqs.map((faq) => (
          <li key={faq.id_pregunta} className="rounded-xl bg-crema">
            <button
              type="button"
              aria-expanded={abiertaId === faq.id_pregunta}
              onClick={() => setAbiertaId((id) => id === faq.id_pregunta ? null : faq.id_pregunta)}
              className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left font-semibold"
            >
              {faq.pregunta}
              <span aria-hidden className="text-terracota-600">{abiertaId === faq.id_pregunta ? '−' : '+'}</span>
            </button>
            {abiertaId === faq.id_pregunta && (
              <p className="whitespace-pre-line px-4 pb-4 text-stone-700">{faq.respuesta}</p>
            )}
          </li>
        ))}
      </ul>

      {enlace ? (
        <a href={enlace} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex rounded-xl bg-whatsapp px-5 py-3 font-bold text-white">
          ¿Necesitas más ayuda? Escribe al equipo de {nombre}
        </a>
      ) : (
        <p className="mt-5 text-sm text-stone-600">El WhatsApp de soporte aún no está configurado.</p>
      )}
    </section>
  )
}
