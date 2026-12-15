// Física compartida. Un solo resorte para todo lo que se presiona,
// una sola curva de salida para todo lo que entra a pantalla.

export const RESORTE_TACTIL = { type: 'spring', stiffness: 400, damping: 28 }
export const RESORTE_LAYOUT = { type: 'spring', stiffness: 380, damping: 34 }
export const EASE_SALIDA = [0.23, 1, 0.32, 1]

export const tactil = {
  whileTap: { scale: 0.97 },
  transition: RESORTE_TACTIL,
}

export const irA = (id) => {
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' })
}

/** Lleva la vista y el foco al primer campo inválido de una sección, ya renderizado. */
export const enfocarPrimerError = (id) => {
  // Tras el commit de React (los errores ya están en el DOM).
  setTimeout(() => {
    const campo = document.querySelector(`#${id} [aria-invalid="true"]`)
    if (!campo) return irA(id)
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    campo.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'center' })
    campo.focus({ preventScroll: true })
  }, 0)
}
