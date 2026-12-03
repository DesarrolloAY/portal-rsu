import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Aviso, Campo, Cargando, claseBoton, claseBotonSec, claseInput, DIAS, Estado, TIPOS_UBICACION } from '../../components/ui'
import { archivoADataUrl, g2Admin } from '../../services/api'

const hoy = () => new Date().toLocaleDateString('en-CA')

/** /gastronomia/admin/emprendedores/:id — ficha, consentimiento, publicación, horarios y ubicaciones. */
export default function EmprendedorFicha() {
  const { id } = useParams()
  const [datos, setDatos] = useState(null)
  const [ficha, setFicha] = useState(null)
  const [horarios, setHorarios] = useState([])
  const [consent, setConsent] = useState({ publica_nombre: true, publica_foto: true, publica_whatsapp: true, fecha_otorgado: hoy(), observacion: '' })
  const [ubic, setUbic] = useState({ tipo: 'punto_venta', nombre_lugar: '', direccion_referencial: '', distrito: '', es_publica: true })
  const [mensaje, setMensaje] = useState({ tipo: 'ok', texto: '' })
  const [errores, setErrores] = useState({})

  const aplicar = (d) => {
    setDatos(d)
    const e = d.emprendedor
    setFicha({
      nombre_publico: e.nombre_publico.startsWith('Por confirmar') ? '' : e.nombre_publico,
      nombre_emprendimiento: e.nombre_emprendimiento.startsWith('Emprendimiento G2-') ? '' : e.nombre_emprendimiento,
      descripcion: e.descripcion || '',
      historia: e.historia || '',
      telefono_whatsapp: e.telefono_whatsapp || '',
    })
    setHorarios(d.horarios.map((h) => ({ ...h, hora_inicio: h.hora_inicio.slice(0, 5), hora_fin: h.hora_fin.slice(0, 5) })))
  }

  useEffect(() => {
    g2Admin.emprendedor(id).then(aplicar).catch((e) => setMensaje({ tipo: 'error', texto: e.message }))
  }, [id])

  const ejecutar = async (promesa, ok) => {
    setMensaje({ tipo: 'ok', texto: '' })
    setErrores({})
    try {
      aplicar(await promesa)
      setMensaje({ tipo: 'ok', texto: ok })
      return true
    } catch (e) {
      setErrores(e.errors || {})
      setMensaje({ tipo: 'error', texto: e.message })
      return false
    }
  }

  if (!datos) return mensaje.texto ? <Aviso>{mensaje.texto}</Aviso> : <Cargando />

  const e = datos.emprendedor
  const vigente = datos.consentimiento_vigente
  const err = (c) => errores[c]?.[0]
  const setF = (c) => (ev) => setFicha((f) => ({ ...f, [c]: ev.target.value }))

  const guardarFicha = (ev) => {
    ev.preventDefault()
    const body = { ...ficha, telefono_whatsapp: ficha.telefono_whatsapp || null }
    if (!body.nombre_publico) delete body.nombre_publico
    if (!body.nombre_emprendimiento) delete body.nombre_emprendimiento
    ejecutar(g2Admin.editarEmprendedor(id, body), 'Ficha guardada.')
  }

  const cambiarFoto = async (ev) => {
    const archivo = ev.target.files[0]
    ev.target.value = ''
    if (!archivo) return
    try {
      ejecutar(g2Admin.editarEmprendedor(id, { foto: await archivoADataUrl(archivo) }), 'Foto actualizada.')
    } catch (er) {
      setMensaje({ tipo: 'error', texto: er.message })
    }
  }

  return (
    <div className="space-y-6">
      <Link to="/gastronomia/admin/emprendedores" className="font-bold text-terracota-700 underline">← Todas las fichas</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold">{e.codigo} · {e.nombre_emprendimiento}</h2>
        <div className="flex items-center gap-2">
          <Estado valor={e.estado} />
          {e.estado === 'publicado' ? (
            <>
              <Link to={`/gastronomia/cocinera/${e.slug}`} className={claseBotonSec}>Ver perfil público</Link>
              <button type="button" className={claseBotonSec} onClick={() => ejecutar(g2Admin.despublicar(id), 'Perfil despublicado.')}>Despublicar</button>
            </>
          ) : (
            <button type="button" className="rounded-xl bg-green-700 px-4 py-2 font-bold text-white" onClick={() => ejecutar(g2Admin.publicar(id), '¡Perfil publicado!')}>
              Publicar perfil
            </button>
          )}
        </div>
      </div>
      <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---------------- Ficha ---------------- */}
        <form onSubmit={guardarFicha} className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-stone-200">
          <h3 className="text-xl font-extrabold">1. Ficha pública</h3>
          <Aviso tipo="ok">No registres DNI, edad ni domicilio. Solo los datos que la persona autorizó.</Aviso>
          <div className="flex items-center gap-4">
            {e.foto_perfil ? <img src={e.foto_perfil} alt="" className="h-20 w-20 rounded-full object-cover" /> : <span className="grid h-20 w-20 place-items-center rounded-full bg-stone-100 text-sm">Sin foto</span>}
            <label className={`${claseBotonSec} cursor-pointer`}>
              Cambiar foto
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={cambiarFoto} />
            </label>
            {e.foto_perfil && <button type="button" className="text-sm font-bold text-red-700" onClick={() => ejecutar(g2Admin.editarEmprendedor(id, { quitar_foto: true }), 'Foto quitada.')}>Quitar</button>}
          </div>
          <Campo etiqueta="Nombre autorizado *" ayuda="Como aparecerá en el portal (ej.: Mamá Rosa)." error={err('nombre_publico')}>
            <input className={claseInput} maxLength={120} value={ficha.nombre_publico} onChange={setF('nombre_publico')} placeholder={e.nombre_publico} />
          </Campo>
          <Campo etiqueta="Nombre del emprendimiento *" error={err('nombre_emprendimiento')}>
            <input className={claseInput} maxLength={150} value={ficha.nombre_emprendimiento} onChange={setF('nombre_emprendimiento')} placeholder={e.nombre_emprendimiento} />
          </Campo>
          <Campo etiqueta="WhatsApp para pedidos" ayuda="9 dígitos, sin +51. Solo se muestra si el consentimiento lo autoriza." error={err('telefono_whatsapp')}>
            <input className={claseInput} inputMode="numeric" maxLength={9} value={ficha.telefono_whatsapp} onChange={setF('telefono_whatsapp')} placeholder="987654321" />
          </Campo>
          <Campo etiqueta="Descripción corta" error={err('descripcion')}>
            <textarea rows={2} maxLength={600} className={claseInput} value={ficha.descripcion} onChange={setF('descripcion')} />
          </Campo>
          <Campo etiqueta="Su historia" error={err('historia')}>
            <textarea rows={5} maxLength={3000} className={claseInput} value={ficha.historia} onChange={setF('historia')} />
          </Campo>
          <button className={claseBoton}>Guardar ficha</button>
        </form>

        <div className="space-y-6">
          {/* ---------------- Consentimiento ---------------- */}
          <section className="space-y-3 rounded-3xl bg-white p-5 ring-1 ring-stone-200">
            <h3 className="text-xl font-extrabold">2. Consentimiento (Ley N.° 29733)</h3>
            {vigente ? (
              <p className="rounded-xl bg-green-50 p-3 text-green-900">
                Vigente desde {vigente.fecha_otorgado}: nombre {vigente.publica_nombre ? 'sí' : 'no'} · foto {vigente.publica_foto ? 'sí' : 'no'} · WhatsApp {vigente.publica_whatsapp ? 'sí' : 'no'}
              </p>
            ) : (
              <p className="rounded-xl bg-amber-50 p-3 text-amber-900">Sin consentimiento vigente: el perfil no puede publicarse.</p>
            )}
            <form
              className="space-y-2"
              onSubmit={(ev) => {
                ev.preventDefault()
                ejecutar(g2Admin.consentimiento(id, consent), 'Consentimiento registrado.')
              }}
            >
              {[['publica_nombre', 'Autoriza publicar su nombre'], ['publica_foto', 'Autoriza publicar su foto'], ['publica_whatsapp', 'Autoriza recibir pedidos por WhatsApp']].map(([c, t]) => (
                <label key={c} className="flex items-center gap-2 font-semibold">
                  <input type="checkbox" className="h-5 w-5" checked={consent[c]} onChange={(ev) => setConsent((s) => ({ ...s, [c]: ev.target.checked }))} /> {t}
                </label>
              ))}
              <div className="grid gap-3 md:grid-cols-2">
                <Campo etiqueta="Fecha de firma" error={err('fecha_otorgado')}>
                  <input type="date" max={hoy()} required className={claseInput} value={consent.fecha_otorgado} onChange={(ev) => setConsent((s) => ({ ...s, fecha_otorgado: ev.target.value }))} />
                </Campo>
                <Campo etiqueta="Observación">
                  <input maxLength={255} className={claseInput} value={consent.observacion} onChange={(ev) => setConsent((s) => ({ ...s, observacion: ev.target.value }))} />
                </Campo>
              </div>
              <button className={claseBoton}>Registrar consentimiento firmado</button>
            </form>
            {datos.consentimientos.length > 0 && (
              <details>
                <summary className="cursor-pointer font-bold">Historial ({datos.consentimientos.length})</summary>
                <ul className="mt-2 space-y-1 text-sm">
                  {datos.consentimientos.map((c) => (
                    <li key={c.id_consentimiento} className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-1">
                      <span>
                        {c.fecha_otorgado?.slice(0, 10)} · N:{c.publica_nombre ? 'sí' : 'no'} F:{c.publica_foto ? 'sí' : 'no'} W:{c.publica_whatsapp ? 'sí' : 'no'}
                        {c.fecha_revocado && <strong className="text-red-700"> · revocado {c.fecha_revocado.slice(0, 10)}</strong>}
                      </span>
                      {!c.fecha_revocado && (
                        <button
                          type="button"
                          className="font-bold text-red-700"
                          onClick={() => window.confirm('Al revocar, el perfil y sus platos salen del portal. ¿Continuar?') && ejecutar(g2Admin.revocar(c.id_consentimiento), 'Consentimiento revocado.')}
                        >
                          Revocar
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>

          {/* ---------------- Horarios ---------------- */}
          <section className="space-y-3 rounded-3xl bg-white p-5 ring-1 ring-stone-200">
            <h3 className="text-xl font-extrabold">Horario de atención</h3>
            {horarios.map((h, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <select aria-label="Día" className={`${claseInput} w-36`} value={h.dia_semana} onChange={(ev) => setHorarios((hs) => hs.map((x, j) => (j === i ? { ...x, dia_semana: Number(ev.target.value) } : x)))}>
                  {DIAS.slice(1).map((d, k) => <option key={d} value={k + 1}>{d}</option>)}
                </select>
                <input aria-label="Desde" type="time" className={`${claseInput} w-32`} value={h.hora_inicio} onChange={(ev) => setHorarios((hs) => hs.map((x, j) => (j === i ? { ...x, hora_inicio: ev.target.value } : x)))} />
                <input aria-label="Hasta" type="time" className={`${claseInput} w-32`} value={h.hora_fin} onChange={(ev) => setHorarios((hs) => hs.map((x, j) => (j === i ? { ...x, hora_fin: ev.target.value } : x)))} />
                <button type="button" className="font-bold text-red-700" onClick={() => setHorarios((hs) => hs.filter((_, j) => j !== i))}>Quitar</button>
              </div>
            ))}
            <div className="flex gap-2">
              <button type="button" className={claseBotonSec} onClick={() => setHorarios((hs) => [...hs, { dia_semana: 6, hora_inicio: '08:00', hora_fin: '14:00' }])}>+ Agregar día</button>
              <button type="button" className={claseBoton} onClick={() => ejecutar(g2Admin.horarios(id, horarios), 'Horario guardado.')}>Guardar horario</button>
            </div>
          </section>

          {/* ---------------- Ubicaciones ---------------- */}
          <section className="space-y-3 rounded-3xl bg-white p-5 ring-1 ring-stone-200">
            <h3 className="text-xl font-extrabold">Dónde vende</h3>
            <p className="text-sm text-stone-600">Solo puntos de venta, ferias, talleres o puntos de encuentro. Nunca su domicilio.</p>
            <ul className="space-y-1">
              {datos.ubicaciones.map((u) => (
                <li key={u.id_ubicacion} className="flex items-center justify-between gap-2">
                  <span><strong>{TIPOS_UBICACION[u.tipo]}:</strong> {u.nombre_lugar}{u.distrito ? ` (${u.distrito})` : ''}{u.es_publica ? '' : ' · privada'}</span>
                  <button type="button" className="font-bold text-red-700" onClick={() => ejecutar(g2Admin.borrarUbicacion(u.id_ubicacion), 'Ubicación eliminada.')}>Quitar</button>
                </li>
              ))}
            </ul>
            <form
              className="grid gap-2 md:grid-cols-2"
              onSubmit={async (ev) => {
                ev.preventDefault()
                if (await ejecutar(g2Admin.crearUbicacion(id, ubic), 'Ubicación agregada.')) {
                  setUbic({ tipo: 'punto_venta', nombre_lugar: '', direccion_referencial: '', distrito: '', es_publica: true })
                }
              }}
            >
              <select aria-label="Tipo" className={claseInput} value={ubic.tipo} onChange={(ev) => setUbic((u) => ({ ...u, tipo: ev.target.value }))}>
                {Object.entries(TIPOS_UBICACION).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
              <input required minLength={3} aria-label="Nombre del lugar" placeholder="Ej.: Mercado San Pedro, puesto 45" className={claseInput} value={ubic.nombre_lugar} onChange={(ev) => setUbic((u) => ({ ...u, nombre_lugar: ev.target.value }))} />
              <input aria-label="Referencia" placeholder="Referencia" className={claseInput} value={ubic.direccion_referencial} onChange={(ev) => setUbic((u) => ({ ...u, direccion_referencial: ev.target.value }))} />
              <input aria-label="Distrito" placeholder="Distrito" className={claseInput} value={ubic.distrito} onChange={(ev) => setUbic((u) => ({ ...u, distrito: ev.target.value }))} />
              <button className={`${claseBotonSec} md:col-span-2`}>+ Agregar ubicación</button>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}
