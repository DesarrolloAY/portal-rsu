import { useEffect, useState } from 'react'
import { api } from '../../core/api/client'

const API_FAQS = '/core/admin/bloques/G3/faqs'

const nuevaPregunta = { pregunta: '', respuesta: '', orden: 0, activo: true }

export default function AdminPanel({ onConfiguracionActualizada, usuario }) {
  const [configuracion, setConfiguracion] = useState(null)
  const [faqs, setFaqs] = useState([])
  const [nueva, setNueva] = useState(nuevaPregunta)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  const cargar = async (signal) => {
    setCargando(true)
    setError('')
    try {
      const [config, preguntas] = await Promise.all([
        api('/g3/configuracion', { signal }),
        api('/g3/admin/faqs', { signal }),
      ])
      setConfiguracion(config.configuracion)
      setFaqs(preguntas.faqs)
    } catch (e) {
      if (e.name !== 'AbortError') setError(e.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    const control = new AbortController()
    cargar(control.signal)
    return () => control.abort()
  }, [])

  const guardarConfiguracion = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      const resultado = await api('/g3/admin/configuracion', {
        method: 'PUT',
        body: configuracion,
      })
      setConfiguracion(resultado.configuracion)
      onConfiguracionActualizada(resultado.configuracion)
      setMensaje('Configuración guardada.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const guardarFaq = async (faq) => {
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      const resultado = await api(`${API_FAQS}/${faq.id_pregunta}`, {
        method: 'PUT',
        body: faq,
      })
      setFaqs((lista) => lista.map((item) => item.id_pregunta === faq.id_pregunta ? resultado.faq : item))
      setMensaje('Pregunta frecuente guardada.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const agregarFaq = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      const resultado = await api(API_FAQS, { method: 'POST', body: nueva })
      setFaqs((lista) => [...lista, resultado.faq])
      setNueva(nuevaPregunta)
      setMensaje('Pregunta frecuente agregada.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const eliminarFaq = async (id) => {
    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      await api(`${API_FAQS}/${id}`, { method: 'DELETE' })
      setFaqs((lista) => lista.filter((faq) => faq.id_pregunta !== id))
      setMensaje('Pregunta frecuente eliminada.')
    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const cambiarFaq = (id, campo, valor) =>
    setFaqs((lista) => lista.map((faq) => faq.id_pregunta === id ? { ...faq, [campo]: valor } : faq))

  if (cargando) return <p className="py-8 text-stone-600">Cargando administración...</p>

  return (
    <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:p-8">
      <h2 className="font-display text-2xl font-extrabold">Administración de G3</h2>
      <p className="mt-1 text-sm text-stone-600">Sesión: {usuario.name}</p>
      <p className="mt-2 text-sm text-stone-600">
        El QR y los datos de pago no están definidos en el esquema SQL v03. El portal sigue derivando los pedidos y el acuerdo de pago al WhatsApp de cada emprendedor.
      </p>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
      {mensaje && <p role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-800">{mensaje}</p>}

      {configuracion && (
        <form onSubmit={guardarConfiguracion} className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold">
            Nombre comercial del módulo
            <input required maxLength={120} value={configuracion.nombre_comercial || ''} onChange={(e) => setConfiguracion({ ...configuracion, nombre_comercial: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold">
            WhatsApp de soporte (9 dígitos)
            <input inputMode="numeric" pattern="9[0-9]{8}" maxLength={9} value={configuracion.whatsapp_soporte || ''} onChange={(e) => setConfiguracion({ ...configuracion, whatsapp_soporte: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold">
            Color del módulo
            <input type="color" value={configuracion.color_hex || '#C2507A'} onChange={(e) => setConfiguracion({ ...configuracion, color_hex: e.target.value })} className="mt-1 block h-12 w-full rounded-xl border border-stone-300 p-1" />
          </label>
          <label className="text-sm font-semibold">
            Icono (emoji o texto corto)
            <input maxLength={40} value={configuracion.icono || ''} onChange={(e) => setConfiguracion({ ...configuracion, icono: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold md:col-span-2">
            Descripción
            <textarea maxLength={400} rows={2} value={configuracion.descripcion || ''} onChange={(e) => setConfiguracion({ ...configuracion, descripcion: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <label className="text-sm font-semibold md:col-span-2">
            URL de imagen de portada
            <input maxLength={255} value={configuracion.imagen_portada || ''} onChange={(e) => setConfiguracion({ ...configuracion, imagen_portada: e.target.value })} className="mt-1 w-full rounded-xl border border-stone-300 p-3" />
          </label>
          <button disabled={guardando} className="rounded-xl bg-terracota-700 px-5 py-3 font-bold text-white disabled:opacity-60 md:col-span-2">
            {guardando ? 'Guardando...' : 'Guardar configuración'}
          </button>
        </form>
      )}

      <div className="mt-10 border-t border-stone-200 pt-6">
        <h3 className="font-display text-xl font-extrabold">Preguntas frecuentes</h3>
        <p className="mt-1 text-sm text-stone-600">Publica solo respuestas confirmadas por el equipo del módulo.</p>
        <div className="mt-4 space-y-4">
          {faqs.map((faq) => (
            <article key={faq.id_pregunta} className="grid gap-3 rounded-2xl bg-crema p-4">
              <input aria-label="Pregunta" maxLength={255} value={faq.pregunta} onChange={(e) => cambiarFaq(faq.id_pregunta, 'pregunta', e.target.value)} className="rounded-xl border border-stone-300 p-3 font-semibold" />
              <textarea aria-label="Respuesta" maxLength={2000} rows={3} value={faq.respuesta} onChange={(e) => cambiarFaq(faq.id_pregunta, 'respuesta', e.target.value)} className="rounded-xl border border-stone-300 p-3" />
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" checked={Boolean(faq.activo)} onChange={(e) => cambiarFaq(faq.id_pregunta, 'activo', e.target.checked)} />
                  Visible al público
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  Orden
                  <input type="number" min="0" max="999" value={faq.orden ?? 0} onChange={(e) => cambiarFaq(faq.id_pregunta, 'orden', Number(e.target.value))} className="w-20 rounded-lg border border-stone-300 p-2" />
                </label>
                <button type="button" disabled={guardando} onClick={() => guardarFaq(faq)} className="rounded-lg bg-terracota-700 px-4 py-2 font-bold text-white disabled:opacity-60">Guardar</button>
                <button type="button" disabled={guardando} onClick={() => window.confirm('¿Eliminar esta pregunta frecuente?') && eliminarFaq(faq.id_pregunta)} className="rounded-lg border border-red-300 px-4 py-2 font-bold text-red-800 disabled:opacity-60">Eliminar</button>
              </div>
            </article>
          ))}
          {faqs.length === 0 && <p className="text-sm text-stone-600">Todavía no hay preguntas frecuentes para este módulo.</p>}
        </div>

        <form onSubmit={agregarFaq} className="mt-6 grid gap-3 rounded-2xl border border-dashed border-stone-300 p-4">
          <h4 className="font-bold">Agregar pregunta</h4>
          <input required maxLength={255} placeholder="Pregunta" value={nueva.pregunta} onChange={(e) => setNueva({ ...nueva, pregunta: e.target.value })} className="rounded-xl border border-stone-300 p-3" />
          <textarea required maxLength={2000} rows={3} placeholder="Respuesta confirmada" value={nueva.respuesta} onChange={(e) => setNueva({ ...nueva, respuesta: e.target.value })} className="rounded-xl border border-stone-300 p-3" />
          <button disabled={guardando} className="rounded-xl border-2 border-terracota-700 px-5 py-3 font-bold text-terracota-700 disabled:opacity-60">
            {guardando ? 'Guardando...' : 'Agregar FAQ'}
          </button>
        </form>
      </div>
    </section>
  )
}
