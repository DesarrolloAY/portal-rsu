import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { api } from '../api/client'
import { MODULOS } from '../config/modulos'
import { useSupport } from '../support/SupportContext'

const SOPORTE_RSU = import.meta.env.VITE_SOPORTE_WHATSAPP || ''

const enlaceWhatsApp = (telefono, texto) =>
  `https://wa.me/51${String(telefono).replace(/\D/g, '').slice(-9)}?text=${encodeURIComponent(texto)}`

/**
 * Ventana flotante de ayuda presente en todo el portal.
 * Nivel 1: preguntas frecuentes (generales + las del módulo que se está viendo).
 * Nivel 2: si no resolvió la duda, WhatsApp directo con el vendedor o con soporte RSU.
 */
export default function FloatingSupportWidget() {
  const { pathname } = useLocation()
  const support = useSupport()
  const [abierto, setAbierto] = useState(false)
  const [pestana, setPestana] = useState('faq')
  const [faqs, setFaqs] = useState([])
  const [soporteBloque, setSoporteBloque] = useState('')
  const [cargando, setCargando] = useState(false)
  const [abiertaId, setAbiertaId] = useState(null)

  const modulo = MODULOS.find((m) => pathname.split('/')[1] === m.slug)

  useEffect(() => {
    if (!abierto) return
    const control = new AbortController()
    setCargando(true)
    api(`/core/faqs${modulo ? `?bloque=${modulo.slug}` : ''}`, { signal: control.signal })
      .then((d) => {
        setFaqs(d.faqs || [])
        setSoporteBloque(d.bloque?.whatsapp_soporte || '')
      })
      .catch((e) => e.name !== 'AbortError' && setFaqs([]))
      .finally(() => setCargando(false))
    return () => control.abort()
  }, [abierto, modulo])

  const contacto = support?.contacto
  const telefonoSoporte = soporteBloque || SOPORTE_RSU

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {abierto && (
        <section
          aria-labelledby="titulo-ayuda"
          className="mb-3 flex max-h-[70vh] w-[min(24rem,92vw)] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/10"
        >
          <header className="bg-terracota-900 px-5 py-4 text-white">
            <h2 id="titulo-ayuda" className="font-display text-lg font-extrabold">¿En qué te ayudamos?</h2>
            <p className="text-sm text-maiz-300">{modulo ? modulo.comercial : 'Portal RSU · UAC'}</p>
          </header>

          <div className="grid grid-cols-2 border-b border-stone-200 font-bold" role="tablist">
            {[['faq', 'Preguntas frecuentes'], ['chat', 'Escribir por WhatsApp']].map(([valor, texto]) => (
              <button
                key={valor}
                type="button"
                role="tab"
                aria-selected={pestana === valor}
                onClick={() => setPestana(valor)}
                className={`py-3 text-sm ${pestana === valor ? 'border-b-4 border-maiz-400 text-terracota-700' : 'text-stone-500'}`}
              >
                {texto}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {pestana === 'faq' ? (
              <>
                {cargando && <p className="text-stone-500">Cargando preguntas...</p>}
                {!cargando && faqs.length === 0 && <p className="text-stone-500">Aún no hay preguntas frecuentes. Escríbenos por WhatsApp.</p>}
                <ul className="space-y-2">
                  {faqs.map((f) => (
                    <li key={f.id_pregunta} className="rounded-xl bg-crema">
                      <button
                        type="button"
                        aria-expanded={abiertaId === f.id_pregunta}
                        onClick={() => setAbiertaId((id) => (id === f.id_pregunta ? null : f.id_pregunta))}
                        className="flex w-full items-start justify-between gap-2 px-4 py-3 text-left font-semibold"
                      >
                        {f.pregunta}
                        <span aria-hidden className="text-terracota-600">{abiertaId === f.id_pregunta ? '−' : '+'}</span>
                      </button>
                      {abiertaId === f.id_pregunta && <p className="px-4 pb-4 text-stone-700">{f.respuesta}</p>}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => setPestana('chat')} className="mt-4 w-full rounded-xl border-2 border-whatsapp py-2.5 font-bold text-whatsapp">
                  ¿No resolviste tu duda? Escríbenos
                </button>
              </>
            ) : (
              <div className="space-y-3">
                {contacto?.telefono && (
                  <a
                    href={enlaceWhatsApp(contacto.telefono, `Hola, ${contacto.nombre}. Te escribo desde el Portal RSU de la UAC.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-2xl bg-whatsapp p-4 text-white"
                  >
                    <span className="block text-sm">Hablar con el vendedor</span>
                    <span className="block text-lg font-extrabold">{contacto.nombre}</span>
                  </a>
                )}
                {telefonoSoporte ? (
                  <a
                    href={enlaceWhatsApp(telefonoSoporte, `Hola, equipo RSU. Tengo una consulta sobre el portal${modulo ? ` (${modulo.comercial})` : ''}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-2xl border-2 border-whatsapp p-4 text-whatsapp"
                  >
                    <span className="block text-sm">Soporte del portal</span>
                    <span className="block text-lg font-extrabold">Equipo RSU · UAC</span>
                  </a>
                ) : (
                  !contacto?.telefono && <p className="text-stone-600">El canal de soporte se habilitará pronto.</p>
                )}
                <p className="text-sm text-stone-500">Atención de lunes a sábado. Nunca te pediremos contraseñas ni datos de tarjetas.</p>
              </div>
            )}
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        className="flex items-center gap-2 rounded-full bg-terracota-700 py-3 pl-4 pr-5 text-lg font-extrabold text-white shadow-xl hover:bg-terracota-600"
      >
        <span aria-hidden className="text-2xl">{abierto ? '×' : '💬'}</span>
        {abierto ? 'Cerrar' : 'Ayuda'}
      </button>
    </div>
  )
}
