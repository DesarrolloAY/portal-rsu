import { useId } from 'react'
import { AnimatePresence, motion } from '../../vendor/motion'

export const claseControl = (conError) =>
  `block w-full rounded-xl border bg-hoja px-4 text-base text-carbon placeholder:text-tinta-3/80 transition-[border-color,box-shadow] duration-150 outline-none focus:border-acento focus:ring-3 focus:ring-acento/12 ${
    conError ? 'border-acento ring-3 ring-acento/10' : 'border-linea-fuerte hover:border-tinta-3/50'
  }`

/**
 * Etiqueta + control + ayuda/error. `children` recibe las props de accesibilidad
 * para que el control quede asociado sin repetir ids en cada formulario.
 */
export default function Campo({ etiqueta, error, ayuda, opcional = false, className = '', children }) {
  const id = useId()
  const idNota = `${id}-nota`
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-[0.9375rem] font-medium">
        {etiqueta}
        {opcional && <span className="text-sm font-normal text-tinta-3">Opcional</span>}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || ayuda ? idNota : undefined,
        className: claseControl(Boolean(error)),
      })}
      <AnimatePresence initial={false} mode="wait">
        {(error || ayuda) && (
          <motion.p
            key={error ? 'error' : 'ayuda'}
            id={idNota}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className={`mt-1.5 text-sm ${error ? 'text-acento-oscuro' : 'text-tinta-3'}`}
            role={error ? 'alert' : undefined}
          >
            {error || ayuda}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Campo de celular peruano con prefijo fijo +51. */
export function CampoTelefono({ valor, alCambiar, ...campo }) {
  return (
    <Campo {...campo}>
      {({ className, ...a11y }) => (
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base text-tinta-3 tabular-nums">
            +51
          </span>
          <input
            {...a11y}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="984 123 456"
            value={valor}
            onChange={(e) => alCambiar(e.target.value.replace(/\D/g, '').slice(0, 9))}
            className={`${className} h-12 pl-14 tabular-nums`}
          />
        </div>
      )}
    </Campo>
  )
}
