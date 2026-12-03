import { useState } from 'react'
import { Campo } from './comunes'
import { celularValido, g5, soloDigitos } from '../lib'

/** Duda de un visitante. Llega a la pestaña "Dudas" del panel del emprendedor. */
export default function FormConsulta({ emprendedor }) {
  const [f, setF] = useState({ nombre: '', celular: '', mensaje: '' })
  const [errores, setErrores] = useState({})
  const [estado, setEstado] = useState('')

  async function enviar(e) {
    e.preventDefault()
    const errs = {}
    if (f.nombre.trim().length < 3) errs.nombre = 'Escribe tu nombre.'
    if (!celularValido(f.celular)) errs.celular = 'Escribe un celular de 9 dígitos que empiece con 9.'
    if (f.mensaje.trim().length < 5) errs.mensaje = 'Escribe tu duda.'
    setErrores(errs)
    if (Object.keys(errs).length) return
    setEstado('enviando')
    try {
      await g5('/consultas', {
        method: 'POST',
        body: {
          id_emprendedor: emprendedor.id_emprendedor,
          remitente_nombre: f.nombre.trim(),
          remitente_telefono: f.celular,
          mensaje_consulta: f.mensaje.trim(),
        },
      })
      setF({ nombre: '', celular: '', mensaje: '' })
      setEstado('enviada')
    } catch (err) {
      setErrores({ general: err.message })
      setEstado('')
    }
  }

  if (estado === 'enviada') {
    return (
      <section className="g5-tarjeta p-6" aria-live="polite">
        <h2 className="font-display text-2xl">Duda enviada</h2>
        <p className="mt-2 text-lg">Te responderán por WhatsApp al celular que dejaste.</p>
        <button type="button" className="g5-boton-sec mt-4" onClick={() => setEstado('')}>Enviar otra</button>
      </section>
    )
  }

  const poner = (c) => (e) => setF((x) => ({ ...x, [c]: c === 'celular' ? soloDigitos(e.target.value) : e.target.value }))
  return (
    <form onSubmit={enviar} noValidate className="g5-tarjeta space-y-4 p-6" aria-labelledby="titulo-duda">
      <h2 id="titulo-duda" className="font-display text-2xl">¿Tienes una duda?</h2>
      <Campo etiqueta="Tu nombre" id="g5-d-nombre" error={errores.nombre}>
        <input id="g5-d-nombre" className="g5-campo" value={f.nombre} onChange={poner('nombre')} />
      </Campo>
      <Campo etiqueta="Tu celular" id="g5-d-celular" error={errores.celular}>
        <input id="g5-d-celular" type="tel" inputMode="numeric" className="g5-campo" value={f.celular} onChange={poner('celular')} />
      </Campo>
      <Campo etiqueta="Tu duda" id="g5-d-mensaje" error={errores.mensaje}>
        <textarea id="g5-d-mensaje" rows="3" maxLength="2000" className="g5-campo" value={f.mensaje} onChange={poner('mensaje')} />
      </Campo>
      {errores.general && <p className="g5-error" role="alert">{errores.general}</p>}
      <button type="submit" className="g5-boton-sec w-full" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Enviando...' : 'Enviar duda'}
      </button>
    </form>
  )
}
