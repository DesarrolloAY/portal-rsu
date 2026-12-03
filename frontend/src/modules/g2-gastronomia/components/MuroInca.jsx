/** Piedras de un tramo de muro inca (tramo de 160×56 que se repite). */
const PIEDRAS = [
  ['2,3 44,2 50,10 48,26 4,27 1,15', '#7d3f2a'],
  ['53,3 98,2 101,24 95,28 52,27', '#6b3524'],
  ['104,2 157,4 158,20 150,27 106,26', '#84452d'],
  ['2,31 30,30 36,38 34,54 3,54', '#6b3524'],
  ['39,31 80,30 84,42 82,54 40,54', '#84452d'],
  ['87,31 118,30 122,36 120,54 86,54', '#7d3f2a'],
  ['125,30 158,31 158,54 124,54', '#6b3524'],
]

/** Muro inca de piedras encajadas que ocupa todo el ancho. Decorativo. */
export default function MuroInca({ className = '' }) {
  return (
    <svg className={`block w-full ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="g2-muro-inca" width="160" height="56" patternUnits="userSpaceOnUse">
          <rect width="160" height="56" fill="#2b120a" />
          {PIEDRAS.map(([puntos, color]) => (
            <polygon key={puntos} points={puntos} fill={color} stroke="#2b120a" strokeWidth="1.5" strokeLinejoin="round" />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#g2-muro-inca)" />
    </svg>
  )
}
