import { useState } from 'react'
import { Campo } from './comunes'
import { celularValido, enlaceWhatsApp, g5, hora12, horasHasta, hoySQL, mensajeSolicitud, soles, soloDigitos } from '../lib'

const VACIO = { fecha: '', hora: '', personas: '', nombre: '', celular: '', notas: '', punto: '' }

/**
 * Reserva en la quinta o pedido de productos. El visitante no necesita cuenta:
 * la solicitud queda en el panel del emprendedor y además puede avisarle por WhatsApp.
 */
export default function FormSolicitud({ emprendedor, perfil, lineas, alEnviar }) {
  const esReserva = perfil.tipo_operacion === 'reserva_quinta'
  const [f, setF] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [hecha, setHecha] = useState(null)
  const poner = (campo) => (e) => setF((x) => ({ ...x, [campo]: campo === 'celular' ? soloDigitos(e.target.value) : e.target.value }))

  const espacio = lineas.find(({ item }) => item.tipo_item === 'espacio_recreacional')?.item
  const total = lineas.reduce((t, { item, cantidad }) => t + item.precio_referencial * cantidad, 0)

  function validar() {
    const e = {}
    if (!lineas.length) e.lineas = esReserva ? 'Elige un espacio o al menos un plato.' : 'Elige al menos un producto.'
    if (f.nombre.trim().length < 3) e.nombre = 'Escribe tu nombre.'
    if (!celularValido(f.celular)) e.celular = 'Escribe un celular de 9 dígitos que empiece con 9.'
    if (esReserva) {
      if (!f.fecha) e.fecha = 'Elige el día.'
      if (!f.hora) e.hora = 'Elige la hora.'
      else if (perfil.apertura && (f.hora < perfil.apertura || f.hora > perfil.cierre))
        e.hora = `Atendemos de ${hora12(perfil.apertura)} a ${hora12(perfil.cierre)}.`
      if (espacio && !(Number(f.personas) >= 1)) e.personas = '¿Cuántas personas vienen?'
      if (espacio?.cupo_maximo_personas && Number(f.personas) > espacio.cupo_maximo_personas)
        e.personas = `${espacio.titulo} recibe hasta ${espacio.cupo_maximo_personas} personas.`
      const anticipacion = Math.max(0, ...lineas.map(({ item }) => item.anticipacion_minima_horas || 0))
      if (f.fecha && f.hora && horasHasta(f.fecha, f.hora) < anticipacion)
        e.fecha = `Algunos platos se piden con ${anticipacion} horas de anticipación. Elige un día posterior.`
    } else if (perfil.puntos_entrega && !f.punto) {
      e.punto = 'Elige dónde recibir tu pedido.'
    }
    return e
  }

  async function enviar(evento) {
    evento.preventDefault()
    const e = validar()
    setErrores(e)
    if (Object.keys(e).length) return
    setEnviando(true)
    try {
      const notas = [f.punto && `Entrega en ${f.punto}.`, f.notas.trim()].filter(Boolean).join(' ')
      const { solicitud } = await g5('/solicitudes', {
        method: 'POST',
        body: {
          id_emprendedor: emprendedor.id_emprendedor,
          tipo_operacion: perfil.tipo_operacion,
          cliente_nombre: f.nombre.trim(),
          cliente_telefono: f.celular,
          fecha_reserva: esReserva ? f.fecha : null,
          hora_llegada: esReserva ? f.hora : null,
          cantidad_personas: esReserva && espacio ? Number(f.personas) : null,
          notas_especiales: notas || null,
          detalles: lineas.map(({ item, cantidad }) => ({ id_catalogo: item.id_catalogo, cantidad })),
        },
      })
      setHecha({ solicitud, lineas })
      setF(VACIO)
      alEnviar?.()
    } catch (err) {
      setErrores({ general: err.message })
    } finally {
      setEnviando(false)
    }
  }

  if (hecha) {
    return (
      <section className="g5-tarjeta p-6" aria-live="polite">
        <h2 className="font-display text-2xl">{esReserva ? 'Reserva enviada' : 'Pedido enviado'}</h2>
        <p className="mt-2 text-lg">
          {perfil.corto} ya la ve en su panel (N.° {hecha.solicitud.id_solicitud}). Para que te confirme más rápido,
          avísale por WhatsApp.
        </p>
        <div className="mt-5 grid gap-3">
          {emprendedor.telefono_whatsapp && (
            <a
              className="g5-boton g5-whatsapp"
              href={enlaceWhatsApp(emprendedor.telefono_whatsapp, mensajeSolicitud({ solicitud: hecha.solicitud, lineas: hecha.lineas, emprendedor }))}
              target="_blank"
              rel="noopener noreferrer"
            >
              Avisar por WhatsApp
            </a>
          )}
          <button type="button" className="g5-boton-sec" onClick={() => setHecha(null)}>Hacer otra solicitud</button>
        </div>
      </section>
    )
  }

  return (
    <form onSubmit={enviar} noValidate className="g5-tarjeta space-y-4 p-6" aria-labelledby="titulo-solicitud">
      <h2 id="titulo-solicitud" className="font-display text-2xl">{esReserva ? 'Reservar' : 'Hacer pedido'}</h2>

      {lineas.length ? (
        <ul className="space-y-1 border-b border-[var(--g5-linea)] pb-3">
          {lineas.map(({ item, cantidad }) => (
            <li key={item.id_catalogo} className="flex justify-between gap-3">
              <span><span className="g5-tinta-2 tabular-nums">{cantidad} ×</span> {item.titulo}</span>
              <span className="tabular-nums">{soles(item.precio_referencial * cantidad)}</span>
            </li>
          ))}
          <li className="flex justify-between pt-2 text-lg font-bold">
            <span>Total estimado</span>
            <span className="tabular-nums">{soles(total)}</span>
          </li>
        </ul>
      ) : (
        <p className={errores.lineas ? 'g5-error' : 'g5-tinta-2'}>
          {errores.lineas || (esReserva ? 'Elige un espacio o tus platos en la carta.' : 'Elige tus productos de la lista.')}
        </p>
      )}

      {esReserva ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Campo etiqueta="Día" id="g5-fecha" error={errores.fecha}>
              <input id="g5-fecha" type="date" min={hoySQL()} className="g5-campo" value={f.fecha} onChange={poner('fecha')} aria-invalid={!!errores.fecha} />
            </Campo>
            <Campo etiqueta="Hora" id="g5-hora" error={errores.hora}>
              <input id="g5-hora" type="time" min={perfil.apertura} max={perfil.cierre} step="900" className="g5-campo" value={f.hora} onChange={poner('hora')} aria-invalid={!!errores.hora} />
            </Campo>
          </div>
          {espacio && (
            <Campo etiqueta="Personas" id="g5-personas" error={errores.personas}>
              <input id="g5-personas" type="number" min="1" max={espacio.cupo_maximo_personas || 200} inputMode="numeric" className="g5-campo" value={f.personas} onChange={poner('personas')} aria-invalid={!!errores.personas} />
            </Campo>
          )}
        </>
      ) : (
        perfil.puntos_entrega && (
          <Campo etiqueta="Dónde lo recibes" id="g5-punto" error={errores.punto} ayuda="Pagas al recibir.">
            <select id="g5-punto" className="g5-campo" value={f.punto} onChange={poner('punto')} aria-invalid={!!errores.punto}>
              <option value="">Elige un punto</option>
              {perfil.puntos_entrega.map((p) => <option key={p}>{p}</option>)}
            </select>
          </Campo>
        )
      )}

      <Campo etiqueta="Tu nombre" id="g5-nombre" error={errores.nombre}>
        <input id="g5-nombre" autoComplete="name" className="g5-campo" value={f.nombre} onChange={poner('nombre')} aria-invalid={!!errores.nombre} />
      </Campo>
      <Campo etiqueta="Tu celular" id="g5-celular" error={errores.celular}>
        <input id="g5-celular" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="9XXXXXXXX" className="g5-campo" value={f.celular} onChange={poner('celular')} aria-invalid={!!errores.celular} />
      </Campo>
      <Campo etiqueta="Notas (opcional)" id="g5-notas">
        <textarea id="g5-notas" rows="2" maxLength="900" className="g5-campo" value={f.notas} onChange={poner('notas')} />
      </Campo>

      {errores.general && <p className="g5-error" role="alert">{errores.general}</p>}
      <button type="submit" className="g5-boton w-full" disabled={enviando}>
        {enviando ? 'Enviando...' : esReserva ? 'Enviar reserva' : 'Enviar pedido'}
      </button>
    </form>
  )
}
