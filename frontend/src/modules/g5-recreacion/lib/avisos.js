// Avisos del navegador para el panel y la administración. Solo salen si la persona dio
// permiso y la pestaña no está a la vista; con la pestaña abierta basta el aviso en pantalla.

export const avisosSoportados = () => typeof window !== 'undefined' && 'Notification' in window

export const permisoAvisos = () => (avisosSoportados() ? Notification.permission : 'denied')

export const pedirPermisoAvisos = async () => {
  if (!avisosSoportados()) return 'denied'
  try {
    return await Notification.requestPermission()
  } catch {
    return 'denied'
  }
}

/** Aviso del sistema. Al tocarlo vuelve a la pestaña y abre `destino` (una ruta del portal). */
export function avisarNavegador({ titulo, cuerpo, etiqueta, destino }) {
  if (permisoAvisos() !== 'granted' || document.visibilityState === 'visible') return
  try {
    const aviso = new Notification(titulo, {
      body: cuerpo,
      tag: etiqueta,
      lang: 'es',
    })
    aviso.onclick = () => {
      window.focus()
      if (destino && window.location.pathname !== destino) window.location.assign(destino)
      aviso.close()
    }
  } catch {
    // Algunos navegadores móviles solo permiten avisos desde un service worker.
  }
}

const PREFIJO = /^\(\d+\)\s/

/** Antepone "(3) " al título de la pestaña mientras haya cosas por atender. */
export function contadorEnTitulo(cantidad) {
  const base = document.title.replace(PREFIJO, '')
  document.title = cantidad > 0 ? `(${cantidad}) ${base}` : base
}
