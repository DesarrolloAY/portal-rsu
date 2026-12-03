import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useCart } from '../../../core/cart/CartContext'
import { formatoSoles } from '../../../core/config/modulos'
import GrillaProductos from '../components/GrillaProductos'
import { Aviso, Boton, VERDE, VERDE_OSC } from '../components/Ui'
import { g6 } from '../services/g6'

export default function Producto() {
  const { id } = useParams()
  const { agregar } = useCart()
  const [d, setD] = useState(null)
  const [error, setError] = useState('')
  const [foto, setFoto] = useState(0)
  const [cantidad, setCantidad] = useState(1)
  const [leyendo, setLeyendo] = useState(false)
  const [rel, setRel] = useState([])

  useEffect(() => {
    setD(null); setError(''); setFoto(0); setCantidad(1)
    setRel([]); window.speechSynthesis?.cancel(); setLeyendo(false)
    g6.producto(id).then(setD).catch((e) => setError(e.message))
    return () => window.speechSynthesis?.cancel()
  }, [id])

  // Otros productos de la misma categoría
  useEffect(() => {
    if (!d) return
    g6.catalogo({ categoria: d.categoria_slug || '' })
      .then((r) => setRel(r.data.filter((x) => String(x.id_item) !== String(id)).slice(0, 4)))
      .catch(() => setRel([]))
  }, [d, id])

  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-12">
        <Aviso>{error}</Aviso>
        <Link to="/productos-naturales" className="inline-block text-lg font-bold underline" style={{ color: VERDE }}>← Volver al catálogo</Link>
      </div>
    )
  }
  if (!d) return <p className="p-12 text-center text-xl">Cargando…</p>

  const { item, resumen, imagenes, ingredientes, emprendedor, categoria } = d
  const actual = imagenes[foto]

  const hayVoz = typeof window !== 'undefined' && 'speechSynthesis' in window
  const escuchar = () => {
    const voz = window.speechSynthesis
    if (leyendo) { voz.cancel(); setLeyendo(false); return }
    const texto = [
      item.nombre, `Precio: ${Number(item.precio).toFixed(2)} soles`, item.descripcion,
      item.usos_tradicionales && `Uso tradicional. ${item.usos_tradicionales}`,
      ingredientes.length && `Ingredientes: ${ingredientes.map((i) => i.nombre).join(', ')}`,
      item.advertencias && `Advertencias. ${item.advertencias}`,
    ].filter(Boolean).map((t) => String(t).trim().replace(/[.]+$/, '')).join('. ')
    const u = new SpeechSynthesisUtterance(texto)
    u.lang = 'es-PE'; u.rate = 0.9
    u.onend = u.onerror = () => setLeyendo(false)
    voz.cancel(); voz.speak(u); setLeyendo(true)
  }
  const enlaceCompartir = `https://wa.me/?text=${encodeURIComponent(`Mire este producto de Raíces Naturales: ${item.nombre} (S/ ${Number(item.precio).toFixed(2)}) ${window.location.href}`)}`

  const alAgregar = () =>
    agregar({
      tipo: 'pn_producto', id: item.id_producto, nombre: item.nombre, precio: Number(item.precio),
      imagen: resumen.imagen, id_emprendedor: resumen.id_emprendedor, emprendimiento: resumen.nombre_emprendimiento,
    }, cantidad)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Link to="/productos-naturales" className="text-lg font-bold underline" style={{ color: VERDE }}>← Volver al catálogo</Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-3xl bg-stone-100 ring-1 ring-stone-200">
            {actual ? <img src={actual.url_imagen} alt={actual.texto_alternativo} className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-8xl" aria-hidden>🌿</span>}
          </div>
          {imagenes.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {imagenes.map((im, i) => (
                <button key={im.url_imagen} type="button" onClick={() => setFoto(i)} aria-label={`Ver foto ${i + 1}`} aria-current={i === foto}
                  className={`h-20 w-20 overflow-hidden rounded-xl border-4 ${i === foto ? 'border-[#4E7A2E]' : 'border-transparent'}`}>
                  <img src={im.url_imagen} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {categoria && <p className="text-lg font-bold" style={{ color: VERDE }}>{categoria}</p>}
          <h1 className="font-display text-4xl font-extrabold" style={{ color: VERDE_OSC }}>{item.nombre}</h1>
          <p className="mt-1 text-lg text-stone-600">
            {item.presentacion && <>{item.presentacion} · </>}por <b>{resumen.nombre_emprendimiento}</b>
          </p>
          <p className="mt-4 text-4xl font-extrabold text-terracota-700">{formatoSoles(item.precio)}</p>
          <p className="mt-1 text-lg text-stone-600">{item.stock > 0 ? `Quedan ${item.stock} unidades` : 'Agotado'}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-xl border-2 border-stone-300 bg-white" role="group" aria-label="Cantidad">
              <button type="button" aria-label="Menos" onClick={() => setCantidad((c) => Math.max(1, c - 1))} className="h-12 w-14 text-2xl font-bold">−</button>
              <span className="min-w-12 text-center text-xl font-extrabold" aria-live="polite">{cantidad}</span>
              <button type="button" aria-label="Más" onClick={() => setCantidad((c) => Math.min(item.stock || 1, c + 1))} className="h-12 w-14 text-2xl font-bold">+</button>
            </div>
            <Boton onClick={alAgregar} disabled={item.stock <= 0} className="flex-1 sm:flex-none">Agregar al carrito</Boton>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {hayVoz && <Boton variante="borde" onClick={escuchar} aria-pressed={leyendo}>{leyendo ? '⏹ Detener lectura' : '🔊 Escuchar este producto'}</Boton>}
            <a href={enlaceCompartir} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-stone-300 bg-white px-5 text-lg font-extrabold hover:border-stone-500">Compartir por WhatsApp</a>
          </div>
          <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('g6:abrir-agente'))}
            className="mt-4 text-lg font-bold underline" style={{ color: VERDE }}>¿Tiene una duda sobre este producto? Pregunte aquí</button>

          <div className="mt-8 space-y-4">
            {item.descripcion && <Bloque titulo="Descripción">{item.descripcion}</Bloque>}
            {item.usos_tradicionales && <Bloque titulo="Uso tradicional">{item.usos_tradicionales}</Bloque>}
            {ingredientes.length > 0 && (
              <Bloque titulo="Ingredientes">
                <ul className="flex flex-wrap gap-2">
                  {ingredientes.map((i) => (
                    <li key={i.nombre} className={`rounded-full px-4 py-1 text-lg font-semibold ${i.es_alergeno ? 'bg-amber-100 text-amber-900' : 'bg-stone-100'}`}>
                      {i.nombre}{i.es_alergeno ? ' (alérgeno)' : ''}
                    </li>
                  ))}
                </ul>
              </Bloque>
            )}
            {item.advertencias && (
              <div role="note" className="rounded-2xl border-l-8 border-maiz-400 bg-maiz-300/20 p-5">
                <h2 className="text-xl font-extrabold">Advertencias</h2>
                <p className="mt-1 text-lg">{item.advertencias}</p>
              </div>
            )}
            <p className="text-base text-stone-600">Los productos naturales son de uso tradicional y no reemplazan un tratamiento médico. Ante dudas, embarazo o enfermedades, consulte a un profesional de la salud.</p>
          </div>

          {emprendedor && (
            <aside className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
              <p className="text-base text-stone-600">Elaborado por</p>
              <p className="font-display text-2xl font-extrabold" style={{ color: VERDE_OSC }}>{emprendedor.nombre_emprendimiento}</p>
              <p className="text-lg text-stone-700">{emprendedor.nombre_publico}</p>
            </aside>
          )}
        </div>
      </div>

      {rel.length > 0 && (
        <section aria-labelledby="otros" className="mt-14">
          <h2 id="otros" className="mb-5 font-display text-3xl font-extrabold" style={{ color: VERDE_OSC }}>Otros productos que le pueden interesar</h2>
          <GrillaProductos items={rel} />
        </section>
      )}
    </div>
  )
}

function Bloque({ titulo, children }) {
  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200">
      <h2 className="text-xl font-extrabold" style={{ color: VERDE_OSC }}>{titulo}</h2>
      <div className="mt-1 whitespace-pre-line text-lg">{children}</div>
    </section>
  )
}
