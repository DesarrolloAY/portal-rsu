import { useState } from 'react'

/**
 * Foto real o, mientras carga o si falla, un espacio liso del tamaño exacto.
 * `cubrir` la extiende sobre todo su contenedor (escenas). `opcional` la oculta si no hay foto.
 */
export default function Imagen({ src, alt, className = '', prioridad = false, opcional = false, cubrir = false, oscura = false, estilo }) {
  const [estado, setEstado] = useState(src ? 'cargando' : 'sin-foto')

  if (opcional && estado === 'sin-foto') return null

  return (
    <div
      className={`${cubrir ? 'absolute inset-0' : 'relative'} overflow-hidden ${oscura ? 'bg-[#2b251e]' : 'bg-crema'} ${className} ${
        opcional && estado !== 'lista' ? 'hidden' : ''
      }`}
      style={estilo}
      role={estado === 'lista' ? undefined : 'img'}
      aria-label={estado === 'lista' ? undefined : alt}
    >
      {src && estado !== 'sin-foto' && (
        <img
          src={src}
          alt={alt}
          loading={prioridad ? 'eager' : 'lazy'}
          fetchPriority={prioridad ? 'high' : undefined}
          decoding="async"
          onLoad={() => setEstado('lista')}
          onError={() => setEstado('sin-foto')}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${estado === 'lista' ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  )
}
