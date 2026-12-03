import { Aparecer } from './Animado'

/** Cabecera de sección: titular grande centrado y una frase útil debajo, con enlace opcional. */
export default function Encabezado({ titulo, bajada, extra }) {
  return (
    <Aparecer className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
      <h2 className="text-[clamp(2.75rem,7vw,5.25rem)] text-acento">{titulo}</h2>
      {bajada && <p className="mx-auto mt-5 max-w-xl text-lg text-tinta-2">{bajada}</p>}
      {extra && <div className="mt-3 flex justify-center">{extra}</div>}
    </Aparecer>
  )
}

/** Enlace de texto con flecha para las cabeceras y tarjetas. */
export function EnlaceFlecha({ children, onClick, href, className = '' }) {
  const Comp = href ? 'a' : 'button'
  return (
    <Comp
      type={href ? undefined : 'button'}
      href={href}
      target={href?.startsWith('http') ? '_blank' : undefined}
      rel={href?.startsWith('http') ? 'noreferrer' : undefined}
      onClick={onClick}
      className={`group inline-flex min-h-11 cursor-pointer items-center gap-1.5 font-medium text-acento ${className}`}
    >
      <span className="enlace-dibujado">{children}</span>
      <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-[3px]">
        →
      </span>
    </Comp>
  )
}
