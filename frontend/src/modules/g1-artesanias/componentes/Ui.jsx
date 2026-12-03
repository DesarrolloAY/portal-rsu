import { useCallback, useEffect, useState } from 'react'

export function Aviso({ tipo = 'info', children }) {
  if (!children) return null
  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}

export function Cargando({ texto = 'Cargando, espere un momento…' }) {
  return <p className="aviso aviso-info" role="status">{texto}</p>
}

/** Casilla de formulario con etiqueta, ayuda y error siempre visibles. */
export function Campo({ id, etiqueta, ayuda, error, children }) {
  return (
    <div className={`campo ${error ? 'campo-error' : ''}`}>
      <label htmlFor={id}>{etiqueta}</label>
      {ayuda && <span className="ayuda" id={`${id}-ayuda`}>{ayuda}</span>}
      {children}
      {error && <span className="error-campo" role="alert">{error}</span>}
    </div>
  )
}

export function Foto({ src, alt = '', className = '' }) {
  if (!src) return <div className={`sin-foto ${className}`}>Sin foto todavía</div>
  return <img src={src} alt={alt} className={className} loading="lazy" />
}

export function Estado({ mapa, estado }) {
  const e = mapa[estado] || { texto: estado, color: 'gris' }
  return <span className={`etiqueta-estado estado-${e.color}`}>{e.texto}</span>
}

/** Foto redonda o la inicial del nombre. */
export function Avatar({ foto, nombre, className = 'avatar' }) {
  if (foto) return <img src={foto} alt="" className={className} />
  return <span className={`${className} avatar-vacio`} aria-hidden="true">{(nombre || '?').trim()[0]}</span>
}

/** Botón con confirmación en dos pasos, sin ventanas emergentes. */
export function BotonConfirmar({ children, pregunta, onConfirmar, className = 'boton boton-peligro', textoSi = 'Sí, continuar' }) {
  const [preguntando, setPreguntando] = useState(false)
  if (!preguntando) {
    return <button type="button" className={className} onClick={() => setPreguntando(true)}>{children}</button>
  }
  return (
    <div className="aviso aviso-alerta" role="alert">
      <p>{pregunta}</p>
      <div className="botones">
        <button type="button" className="boton" onClick={() => { setPreguntando(false); onConfirmar() }}>{textoSi}</button>
        <button type="button" className="boton boton-secundario" onClick={() => setPreguntando(false)}>No, volver</button>
      </div>
    </div>
  )
}

/** Carga datos y maneja "cargando" y "error". */
export function useDatos(cargar, deps = []) {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState(null)
  const [cargando, setCargando] = useState(true)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      setDatos(await cargar())
    } catch (e) {
      setError(e)
    } finally {
      setCargando(false)
    }
  }, deps)

  useEffect(() => {
    recargar()
  }, [recargar])

  return { datos, error, cargando, recargar, setDatos }
}
