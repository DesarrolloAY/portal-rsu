import { useEffect, useRef } from 'react'

/**
 * Repite `consultar` cada `cada` ms mientras `activo` sea true y la pestaña esté a la vista.
 * Al volver a la pestaña consulta en el acto, así lo que llegó mientras tanto se ve enseguida.
 */
export function useSondeo(consultar, { activo, cada = 20000 }) {
  const ultima = useRef(consultar)
  ultima.current = consultar

  useEffect(() => {
    if (!activo) return
    let temporizador
    const ejecutar = () => {
      clearTimeout(temporizador)
      if (document.visibilityState === 'visible') Promise.resolve(ultima.current()).catch(() => {})
      temporizador = setTimeout(ejecutar, cada)
    }
    const alVolver = () => document.visibilityState === 'visible' && ejecutar()

    ejecutar()
    document.addEventListener('visibilitychange', alVolver)
    return () => {
      clearTimeout(temporizador)
      document.removeEventListener('visibilitychange', alVolver)
    }
  }, [activo, cada])
}
