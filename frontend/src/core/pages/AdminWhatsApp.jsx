import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { modulosAdministrados, rutaPanel } from '../config/admin'

const VALIDO = /^9[0-9]{8}$/
const soloDigitos = (v) => v.replace(/\D/g, '').slice(0, 9)
const claseCampo = 'w-44 rounded-xl border border-stone-300 bg-white px-3 py-2 text-lg tracking-wide'
const claseBoton = 'rounded-xl bg-maiz-400 px-4 py-2 font-extrabold text-terracota-900 hover:bg-maiz-500 disabled:cursor-not-allowed disabled:opacity-40'

/** /admin/whatsapp/:slug · a qué número llegan los pedidos de cada emprendedor del grupo. */
export default function AdminWhatsApp() {
  const { slug } = useParams()
  const { user, cargando } = useAuth()
  const modulo = modulosAdministrados(user).find((m) => m.slug === slug)

  if (cargando) return <p className="p-10 text-center text-lg">Cargando...</p>

  if (!modulo) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold text-terracota-900">WhatsApp de pedidos</h1>
        <p className="mt-3 text-lg">Ingresa con la cuenta de administrador de este grupo.</p>
        <Link to="/admin" className={`mt-6 inline-block ${claseBoton}`}>Ir a administración</Link>
      </div>
    )
  }

  return <Numeros key={modulo.slug} modulo={modulo} />
}

function Numeros({ modulo }) {
  const [lista, setLista] = useState(null)
  const [borrador, setBorrador] = useState({})
  const [comun, setComun] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState(null)
  const ruta = `/core/admin/bloques/${modulo.slug}/whatsapp`

  const cargar = useCallback(async () => {
    const d = await api(ruta)
    setLista(d.emprendedores)
  }, [ruta])

  useEffect(() => {
    cargar().catch((e) => setAviso({ error: true, texto: e.message }))
  }, [cargar])

  const guardar = async (destino, numero, id) => {
    setOcupado(true)
    setAviso(null)
    try {
      const d = await api(destino, { method: 'PUT', body: { telefono_whatsapp: numero } })
      await cargar()
      // Solo se descarta lo que se acaba de guardar; lo demás que se esté escribiendo se conserva.
      setBorrador((b) => (id ? { ...b, [id]: undefined } : {}))
      setComun('')
      setAviso({ texto: d.message })
    } catch (e) {
      setAviso({ error: true, texto: e.message })
    } finally {
      setOcupado(false)
      setConfirmando(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-3xl font-extrabold text-terracota-900">WhatsApp de pedidos · {modulo.nombre}</h1>
      <p className="mt-2 text-lg text-stone-700">
        Cada pedido llega al número del emprendedor dueño del producto. Escribe 9 dígitos, sin +51.
      </p>
      {rutaPanel(modulo) && (
        <Link to={rutaPanel(modulo)} className="mt-2 inline-block font-bold text-terracota-700 underline">Volver al panel</Link>
      )}

      {aviso && (
        <p role="status" className={`mt-4 rounded-xl p-4 font-bold ${aviso.error ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'}`}>
          {aviso.texto}
        </p>
      )}

      <section className="mt-6 rounded-2xl bg-white p-5 shadow ring-1 ring-black/5">
        <h2 className="font-display text-xl font-extrabold">Un solo número para todo el grupo</h2>
        <form
          className="mt-3 flex flex-wrap items-center gap-3"
          onSubmit={(e) => { e.preventDefault(); setConfirmando(true) }}
        >
          <label htmlFor="comun" className="sr-only">Número para todo el grupo</label>
          <input id="comun" inputMode="numeric" value={comun} placeholder="9XXXXXXXX" className={claseCampo}
            onChange={(e) => { setComun(soloDigitos(e.target.value)); setConfirmando(false) }} />
          {!confirmando && (
            <button type="submit" className={claseBoton} disabled={ocupado || !VALIDO.test(comun)}>Aplicar a todos</button>
          )}
        </form>
        {confirmando && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="font-bold">Se reemplazarán los números de los {lista?.length ?? 0} emprendedores. ¿Continuar?</p>
            <button type="button" className={claseBoton} disabled={ocupado} onClick={() => guardar(ruta, comun)}>Sí, reemplazar</button>
            <button type="button" className="rounded-xl px-4 py-2 font-bold underline" onClick={() => setConfirmando(false)}>Cancelar</button>
          </div>
        )}
      </section>

      <h2 className="mt-8 font-display text-xl font-extrabold">Número por emprendedor</h2>
      {lista === null ? (
        !aviso?.error && <p className="mt-3">Cargando...</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {lista.map((e) => {
            const actual = e.telefono_whatsapp || ''
            const valor = borrador[e.id_emprendedor] ?? actual
            return (
              <li key={e.id_emprendedor} className="rounded-2xl bg-white p-4 shadow ring-1 ring-black/5">
                <form
                  className="flex flex-wrap items-center gap-3"
                  onSubmit={(ev) => { ev.preventDefault(); guardar(`${ruta}/${e.id_emprendedor}`, valor, e.id_emprendedor) }}
                >
                  <label htmlFor={`wa-${e.id_emprendedor}`} className="min-w-52 flex-1">
                    <span className="block font-extrabold">{e.nombre_emprendimiento || e.nombre_publico}</span>
                    <span className="block text-sm text-stone-600">{e.nombre_publico} · {e.codigo} · {e.estado}</span>
                  </label>
                  <input id={`wa-${e.id_emprendedor}`} inputMode="numeric" value={valor} placeholder="Sin número" className={claseCampo}
                    onChange={(ev) => setBorrador((b) => ({ ...b, [e.id_emprendedor]: soloDigitos(ev.target.value) }))} />
                  <button type="submit" className={claseBoton} disabled={ocupado || valor === actual || !VALIDO.test(valor)}>Guardar</button>
                </form>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
