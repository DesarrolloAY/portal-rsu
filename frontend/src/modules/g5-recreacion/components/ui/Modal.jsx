import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from '../../vendor/motion'
import { X } from '../../vendor/iconos'
import { EASE_SALIDA, tactil } from '../../lib/motion'

const PANEL = {
  // Diálogo centrado: en móvil sube como hoja inferior.
  dialogo: {
    contenedor: 'items-end sm:items-center justify-center sm:p-6',
    panel: 'w-full sm:max-w-xl max-h-[92dvh] rounded-t-2xl sm:rounded-2xl',
    initial: { opacity: 0, y: 12, scale: 0.99 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 8, scale: 0.99, transition: { duration: 0.18, ease: EASE_SALIDA } },
    transition: { duration: 0.28, ease: EASE_SALIDA },
  },
}

export default function Modal({ abierto, alCerrar, titulo, subtitulo, tipo = 'dialogo', children, pie }) {
  const panelRef = useRef(null)
  const config = PANEL[tipo]

  useEffect(() => {
    if (!abierto) return
    const previo = document.activeElement
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    document.addEventListener('keydown', alTeclear)
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', alTeclear)
      document.body.style.overflow = ''
      previo?.focus?.()
    }
  }, [abierto, alCerrar])

  return createPortal(
    <AnimatePresence>
      {abierto && (
        <div className={`fixed inset-0 z-50 flex ${config.contenedor}`}>
          <motion.div
            className="absolute inset-0 bg-carbon/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.2 }}
            onClick={alCerrar}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={titulo}
            tabIndex={-1}
            initial={config.initial}
            animate={config.animate}
            exit={config.exit}
            transition={config.transition}
            className={`relative flex flex-col overflow-hidden bg-hueso shadow-elevada outline-none ${config.panel}`}
          >
            <header className="flex items-start justify-between gap-4 border-b border-linea bg-hoja px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-[1.75rem]">{titulo}</h2>
                {subtitulo && <p className="mt-0.5 text-[0.9375rem] text-tinta-2">{subtitulo}</p>}
              </div>
              <motion.button
                type="button"
                {...tactil}
                onClick={alCerrar}
                aria-label="Cerrar"
                className="-mr-1 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-tinta-2 transition-colors hover:bg-crema hover:text-carbon"
              >
                <X className="size-5" />
              </motion.button>
            </header>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">{children}</div>
            {pie && (
              <footer className="border-t border-linea bg-hoja px-5 py-4 sm:px-6">{pie}</footer>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
