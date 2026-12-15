import { FOTOS } from '../../data/fotos'

/** Atribución que piden las licencias CC BY / CC BY-SA de las fotos referenciales. */
export default function CreditosFotos({ className = '', oscuro = false }) {
  return (
    <details className={`mx-auto max-w-6xl px-5 pb-6 text-sm sm:px-8 ${oscuro ? 'text-[#f6e9df]/70' : 'text-tinta-3'} ${className}`}>
      <summary className={`flex h-11 cursor-pointer items-center ${oscuro ? 'hover:text-white' : 'hover:text-carbon'}`}>
        Fotos referenciales de Wikimedia Commons, hasta tener las fotos propias de cada familia
      </summary>
      <ul className="mt-2 grid gap-x-8 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
        {Object.values(FOTOS).map(({ archivo, autor, licencia }) => (
          <li key={archivo} className="min-w-0">
            <a
              href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(archivo.replaceAll(' ', '_'))}`}
              target="_blank"
              rel="noreferrer"
              className={`underline underline-offset-2 ${oscuro ? 'decoration-white/30 hover:text-white' : 'decoration-linea-fuerte hover:text-carbon'}`}
            >
              {autor}
            </a>
            , {licencia}
            <span className="block truncate opacity-75">{archivo.replace(/\.(jpe?g)$/i, '')}</span>
          </li>
        ))}
      </ul>
    </details>
  )
}
