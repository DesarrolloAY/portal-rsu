import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { formatoSoles } from '../../../core/config/modulos'
import { VERDE, VERDE_OSC, entrada } from './Ui'
import { g6 } from '../services/g6'

/**
 * Asistente del módulo G6 (esquina inferior IZQUIERDA; el widget del núcleo ocupa la derecha).
 *
 *  1. Si está viendo un producto, responde directo con SUS datos (ingredientes, advertencias, uso, precio, stock).
 *  2. Preguntas frecuentes (tabla preguntas_frecuentes: generales + bloque 6), con sinónimos.
 *  3. Búsqueda de productos desde el chat ("busco miel" → enlaces a los productos).
 *  4. Si nada lo resuelve (o el cliente dice «no resolvió mi duda»): pregunta con qué ESPECIALISTA desea hablar y
 *     abre su WhatsApp con la consulta escrita. Lista en backend/.../G6_Naturales/Config/especialistas.json
 * La conversación se recuerda mientras la pestaña siga abierta (sessionStorage).
 */
const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const IGNORAR = new Set(['como', 'para', 'puedo', 'tengo', 'quiero', 'saber', 'sobre', 'este', 'esta', 'tiene', 'tienen', 'hace', 'donde', 'cual', 'cuando', 'porque', 'una', 'unos', 'unas', 'del', 'los', 'las', 'con', 'que', 'por', 'mis', 'busco', 'venden', 'hay', 'favor', 'hola', 'gracias'])

// Palabras distintas que significan lo mismo (todas sin tildes).
const SINONIMOS = {
  yape: 'pago', plin: 'pago', pagar: 'pago', cobran: 'pago', deposito: 'pago', transferencia: 'pago', efectivo: 'pago',
  delivery: 'entrega', envian: 'entrega', envio: 'entrega', recojo: 'entrega', recoger: 'entrega', llega: 'entrega',
  comprar: 'pedido', compra: 'pedido', carrito: 'pedido', ordenar: 'pedido',
  demora: 'tarda', demoran: 'tarda', tardan: 'tarda',
  embarazada: 'embarazo', gestante: 'embarazo', medicina: 'medicamentos', pastillas: 'medicamentos', remedio: 'medicamentos',
  preparar: 'infusion', preparo: 'infusion', hervir: 'infusion', te: 'infusion',
  guardar: 'conservar', conservo: 'conservar', almacenar: 'conservar',
}
const palabras = (t) => norm(t).split(/[^a-z0-9ñ]+/).filter((w) => w.length >= 3 && !IGNORAR.has(w)).map((w) => SINONIMOS[w] || w)

const CONCEPTOS = new Set(['pago', 'entrega', 'pedido', 'tarda', 'embarazo', 'medicamentos', 'infusion', 'conservar'])

/** Raíces de 5 letras de una frase (sin repetir). */
const raices = (t) => [...new Set(palabras(t).map((w) => w.slice(0, 5)))]

/**
 * Qué tanto responde una FAQ a la consulta: una coincidencia con la PREGUNTA vale 2, con la respuesta vale 1.
 * `clave` indica que coincide un concepto fuerte (pago, entrega, pedido…) en la pregunta.
 */
function coincidencias(consulta, faq) {
  const enPregunta = raices(faq.pregunta)
  const enRespuesta = raices(faq.respuesta)
  const q = [...new Set(palabras(consulta))]
  let puntos = 0
  let clave = false
  for (const w of q) {
    const r = w.slice(0, 5)
    if (enPregunta.includes(r)) { puntos += 2; clave = clave || CONCEPTOS.has(w) } else if (enRespuesta.includes(r)) puntos += 1
  }
  return { puntos, clave }
}
/** Responde si suma 3 o más puntos, o si coincide un concepto clave en la pregunta (pago, entrega, pedido…). */
const responde = (c) => c.puntos >= 3 || c.clave
/** ¿La frase pide un producto? («busco miel», «tienen manzanilla», o una o dos palabras sueltas). */
const pideProducto = (q) => /^\s*(busco|quiero|necesito|tienen|venden|hay|me interesa|donde consigo)\b/i.test(norm(q)) || palabras(q).length <= 2

const enlaceWhatsApp = (tel, texto) => `https://wa.me/51${String(tel).replace(/\D/g, '').slice(-9)}?text=${encodeURIComponent(texto)}`
const SALUDO = { de: 'bot', t: '¡Hola! Soy el asistente de Raíces Naturales. Puede tocar un tema, buscar un producto o escribir su pregunta con sus palabras.' }
const CLAVE = 'g6_agente_v1'

const leer = () => {
  try { const m = JSON.parse(sessionStorage.getItem(CLAVE) || '[]'); return Array.isArray(m) && m.length ? m : [SALUDO] } catch { return [SALUDO] }
}

export default function AgenteConsultas() {
  const { pathname } = useLocation()
  const [abierto, setAbierto] = useState(false)
  const [faqs, setFaqs] = useState([])
  const [especialistas, setEspecialistas] = useState([])
  const [prod, setProd] = useState(null) // { id, nombre, item, ingredientes }
  const [texto, setTexto] = useState('')
  const [verMenu, setVerMenu] = useState(false) // cajón de preguntas (cerrado: no estorba a la respuesta)
  const [msgs, setMsgs] = useState(leer)
  const cuerpo = useRef(null)

  useEffect(() => {
    g6.faqs().then((d) => setFaqs(d.faqs || [])).catch(() => {})
    g6.especialistas().then((d) => setEspecialistas(d.especialistas || [])).catch(() => {})
  }, [])

  // Si está mirando un producto, el asistente conoce sus datos.
  useEffect(() => {
    const m = pathname.match(/producto\/(\d+)/)
    if (!m) return setProd(null)
    g6.producto(m[1]).then((d) => setProd({ id: m[1], nombre: d.item.nombre, item: d.item, ingredientes: d.ingredientes })).catch(() => setProd(null))
  }, [pathname])

  useEffect(() => {
    const abrir = () => setAbierto(true)
    window.addEventListener('g6:abrir-agente', abrir)
    return () => window.removeEventListener('g6:abrir-agente', abrir)
  }, [])

  useEffect(() => { try { sessionStorage.setItem(CLAVE, JSON.stringify(msgs.slice(-40))) } catch { /* sin almacenamiento */ } }, [msgs])
  // Deja a la vista la ÚLTIMA pregunta del cliente y, debajo, su respuesta (no salta al final de la lista de opciones).
  useEffect(() => {
    const c = cuerpo.current
    if (!c) return
    const el = c.querySelector('[data-nuevo="1"]')
    c.scrollTop = el ? Math.max(0, el.offsetTop - 8) : 0
  }, [msgs, abierto, verMenu])

  const decir = (...nuevos) => { setVerMenu(false); setMsgs((m) => [...m, ...nuevos]) }

  // ---- respuestas con los datos del producto que está viendo ----
  const DATOS = prod && {
    ingredientes: () => (prod.ingredientes.length
      ? `${prod.nombre} contiene: ${prod.ingredientes.map((i) => i.nombre + (i.es_alergeno ? ' (alérgeno)' : '')).join(', ')}.`
      : 'Este producto aún no tiene ingredientes registrados. Puedo derivarle con un especialista.'),
    advertencias: () => prod.item.advertencias || 'No tiene advertencias registradas. Ante dudas, embarazo o enfermedades, consulte a un profesional de la salud.',
    uso: () => (prod.item.usos_tradicionales ? `Uso tradicional: ${prod.item.usos_tradicionales} No reemplaza un tratamiento médico.` : 'No hay un uso tradicional registrado para este producto.'),
    precio: () => `${prod.nombre} cuesta ${formatoSoles(prod.item.precio)}${prod.item.presentacion ? ` (${prod.item.presentacion})` : ''}. ${prod.item.stock > 0 ? `Quedan ${prod.item.stock} unidades.` : 'Por ahora está agotado.'}`,
  }
  const intencionProducto = (q) => {
    const n = norm(q)
    if (/(ingrediente|contiene|lleva|compone|alergeno|alergia)/.test(n)) return 'ingredientes'
    if (/(advertencia|precaucion|riesgo|contraindic|efecto)/.test(n)) return 'advertencias'
    if (/(sirve|uso|usa|usar|tradicional|tomar|consumir)/.test(n)) return 'uso'
    if (/(precio|cuesta|cuanto|costo|stock|quedan|disponible)/.test(n)) return 'precio'
    return null
  }
  const preguntarDato = (clave, etiqueta) => decir({ de: 'yo', t: etiqueta }, { de: 'bot', t: DATOS[clave](), tipo: 'resolvio', consulta: etiqueta })

  const sugerido = (consulta) => {
    const base = norm(`${consulta} ${prod?.nombre || ''}`)
    const puntos = especialistas.map((e) => [e, (e.palabras || []).filter((p) => base.includes(norm(p))).length])
    const mejor = puntos.sort((a, b) => b[1] - a[1])[0]
    return mejor && mejor[1] > 0 ? mejor[0].id : null
  }

  const derivar = (consulta, intro) =>
    decir({ de: 'bot', t: intro || 'Esa consulta conviene verla con una persona especializada. ¿Con quién desea hablar? Se abrirá su WhatsApp con su pregunta ya escrita.', tipo: 'especialistas', consulta, sugerido: sugerido(consulta) })

  /** Busca por cada palabra (la más larga primero) hasta encontrar productos. */
  const buscarProductos = async (q) => {
    const claves = [...new Set(palabras(q))].sort((a, b) => b.length - a.length).slice(0, 4)
    for (const k of claves) {
      try {
        const r = await g6.catalogo({ q: k })
        if (r.data.length) return r.data.slice(0, 4)
      } catch { return [] }
    }
    return []
  }

  const preguntar = async (e) => {
    e.preventDefault()
    const q = texto.trim()
    if (!q) return
    setTexto('')
    decir({ de: 'yo', t: q })

    const intento = prod && intencionProducto(q)
    if (intento) return decir({ de: 'bot', t: DATOS[intento](), tipo: 'resolvio', consulta: q })

    const buscaProducto = pideProducto(q)
    if (buscaProducto) {
      const productos = await buscarProductos(q)
      if (productos.length) return decir({ de: 'bot', t: 'Encontré estos productos. Toque uno para verlo:', tipo: 'productos', productos, consulta: q })
    }

    const mejor = faqs.map((f) => { const c = coincidencias(q, f); return [f, c] }).sort((a, b) => b[1].puntos - a[1].puntos)[0]
    if (mejor && responde(mejor[1])) return decir({ de: 'bot', t: mejor[0].respuesta, tipo: 'resolvio', consulta: q })

    derivar(q)
  }

  const elegirFaq = (f) => decir({ de: 'yo', t: f.pregunta }, { de: 'bot', t: f.respuesta, tipo: 'resolvio', consulta: f.pregunta })
  const reiniciar = () => { setMsgs([SALUDO]); setVerMenu(false) }
  const ultimo = msgs.length - 1
  const ultimoYo = msgs.map((m) => m.de).lastIndexOf('yo')
  const hablarEspecialista = () => derivar(prod ? `Tengo una consulta sobre ${prod.nombre}.` : 'Quiero hacer una consulta.', 'Con gusto. ¿Con qué especialista desea hablar?')

  /** Opciones para tocar: datos del producto que está viendo + preguntas frecuentes. */
  const opciones = () => (
    <div className="space-y-2">
      {prod && (
        <>
          <p className="text-base font-bold text-stone-600">Sobre «{prod.nombre}»</p>
          <div className="flex flex-wrap gap-2">
            {[['ingredientes', 'Ingredientes'], ['advertencias', 'Advertencias'], ['uso', 'Uso tradicional'], ['precio', 'Precio y stock']].map(([k, t]) => (
              <button key={k} type="button" onClick={() => preguntarDato(k, t)} className="min-h-12 rounded-full border-2 border-green-700 px-4 text-lg font-bold text-green-900 hover:bg-green-50">{t}</button>
            ))}
          </div>
        </>
      )}
      <p className="pt-1 text-base font-bold text-stone-600">Preguntas frecuentes</p>
      {faqs.map((f) => (
        <button key={f.id_pregunta} type="button" onClick={() => elegirFaq(f)}
          className="block min-h-12 w-full rounded-xl border-2 border-stone-300 bg-white px-4 py-2 text-left text-lg font-semibold hover:border-stone-500">{f.pregunta}</button>
      ))}
    </div>
  )

  return (
    <>
      {!abierto && (
        <button type="button" onClick={() => setAbierto(true)} aria-label="Abrir el asistente de consultas"
          style={{ backgroundColor: VERDE }} className="fixed bottom-5 left-5 z-40 flex min-h-14 items-center gap-2 rounded-full px-5 text-lg font-extrabold text-white shadow-xl hover:brightness-90">
          <span aria-hidden className="text-2xl">🌿</span> Asistente
        </button>
      )}
      {abierto && (
        <section role="dialog" aria-label="Asistente de consultas" className="fixed bottom-5 left-5 z-40 flex max-h-[88vh] w-[min(26rem,92vw)] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/10">
          <header className="flex items-center justify-between px-5 py-2 text-white" style={{ backgroundColor: VERDE_OSC }}>
            <div>
              <h2 className="font-display text-xl font-extrabold">Asistente de consultas</h2>
              {prod && <p className="text-base text-white/80">Sobre: {prod.nombre}</p>}
            </div>
            <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar el asistente" className="h-11 w-11 rounded-full text-3xl hover:bg-white/15">×</button>
          </header>

          <div ref={cuerpo} className="relative flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {verMenu && (
              <div className="space-y-3">
                <p className="text-lg font-extrabold">¿Qué desea saber?</p>
                {opciones()}
              </div>
            )}
            {!verMenu && msgs.map((m, i) => (
              <div key={i} data-nuevo={i === ultimoYo ? '1' : undefined}>
                <p className={`max-w-[92%] whitespace-pre-line rounded-2xl px-4 py-3 text-lg ${m.de === 'yo' ? 'ml-auto text-white' : 'bg-stone-100'}`} style={m.de === 'yo' ? { backgroundColor: VERDE } : undefined}>{m.t}</p>

                {m.tipo === 'productos' && (
                  <ul className="mt-2 space-y-2">
                    {m.productos.map((p) => (
                      <li key={p.id_item}>
                        <Link to={`/productos-naturales/producto/${p.id_item}`} onClick={() => setAbierto(false)} className="flex items-center gap-3 rounded-2xl border-2 border-stone-300 p-2 hover:border-green-700">
                          <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-stone-100">{p.imagen && <img src={p.imagen} alt="" className="h-full w-full object-cover" />}</span>
                          <span><span className="block text-lg font-extrabold">{p.nombre}</span><span className="block text-base text-stone-600">{formatoSoles(p.precio)}</span></span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}

                {m.tipo === 'resolvio' && i === ultimo && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" onClick={() => decir({ de: 'yo', t: 'Sí, gracias' }, { de: 'bot', t: '¡Con gusto! Si necesita algo más, aquí estoy.' })}
                      className="min-h-12 rounded-xl border-2 border-stone-300 px-4 text-lg font-bold hover:border-stone-500">Sí, gracias</button>
                    <button type="button" onClick={() => { decir({ de: 'yo', t: 'No resolvió mi duda' }); derivar(m.consulta) }}
                      className="min-h-12 rounded-xl px-4 text-lg font-extrabold text-white" style={{ backgroundColor: VERDE }}>No resolvió mi duda</button>
                  </div>
                )}

                {m.tipo === 'especialistas' && (
                  <ul className="mt-2 space-y-2">
                    {especialistas.map((e) => {
                      const msj = `Hola, equipo de Raíces Naturales (${e.nombre}). Tengo esta consulta${prod ? ` sobre «${prod.nombre}»` : ''}: ${m.consulta}`
                      const sug = m.sugerido === e.id
                      return (
                        <li key={e.id}>
                          {e.whatsapp ? (
                            <a href={enlaceWhatsApp(e.whatsapp, msj)} target="_blank" rel="noopener noreferrer"
                              className={`block rounded-2xl border-2 p-3 hover:bg-green-50 ${sug ? 'border-green-700 bg-green-50' : 'border-stone-300'}`}>
                              {sug && <span className="mb-1 block text-sm font-extrabold text-green-800">Le recomendamos este</span>}
                              <span className="block text-lg font-extrabold">{e.nombre}</span>
                              <span className="block text-base text-stone-600">{e.descripcion}</span>
                              <span className="mt-1 block text-base font-bold text-green-800">Escribir por WhatsApp →</span>
                            </a>
                          ) : (
                            <div className="rounded-2xl border-2 border-dashed border-stone-300 p-3 opacity-70">
                              <span className="block text-lg font-extrabold">{e.nombre}</span>
                              <span className="block text-base">Su WhatsApp se habilitará pronto.</span>
                            </div>
                          )}
                        </li>
                      )
                    })}
                    {especialistas.length === 0 && <li className="rounded-2xl bg-stone-100 p-3 text-lg">Los especialistas se habilitarán pronto.</li>}
                  </ul>
                )}
              </div>
            ))}

            {!verMenu && msgs.length === 1 && (
              <div className="space-y-3 pt-1">
                {opciones()}
                <button type="button" onClick={hablarEspecialista} className="block min-h-12 w-full rounded-xl px-4 py-2 text-left text-lg font-extrabold text-white" style={{ backgroundColor: VERDE }}>Hablar con un especialista</button>
              </div>
            )}
          </div>

          {msgs.length > 1 && (
            <div className="border-t border-stone-200 px-3 pt-2">
              <div className="flex gap-2">
                <button type="button" onClick={() => setVerMenu((v) => !v)} aria-expanded={verMenu} className="min-h-11 flex-1 rounded-xl border-2 border-stone-300 px-2 text-base font-bold hover:border-stone-500">{verMenu ? 'Volver' : 'Preguntas'}</button>
                <button type="button" onClick={hablarEspecialista} className="min-h-11 flex-[1.5] rounded-xl px-2 text-base font-extrabold text-white" style={{ backgroundColor: VERDE }}>Especialista</button>
                <button type="button" onClick={reiniciar} className="min-h-11 flex-1 rounded-xl px-2 text-base font-bold underline">Reiniciar</button>
              </div>
            </div>
          )}

          <form onSubmit={preguntar} className="flex gap-2 px-3 pb-3 pt-2">
            <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escriba su pregunta o un producto" aria-label="Su pregunta" className={entrada} />
            <button className="min-h-12 rounded-xl px-5 text-lg font-extrabold text-white" style={{ backgroundColor: VERDE }}>Enviar</button>
          </form>
        </section>
      )}
    </>
  )
}
