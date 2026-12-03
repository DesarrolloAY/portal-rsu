import Llama from './Llama'
import OllaVapor from './OllaVapor'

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

/**
 * Base de la portada: los Apus al atardecer, el muro inca y la llama que llega caminando.
 * La llama camina UNA vez y se queda parada (con "reducir movimiento" aparece ya parada).
 */
export default function PaisajeCusco() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true">
      {/* Apus: dos cordilleras, la lejana más clara */}
      <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="block h-40 w-full md:h-52">
        <path
          d="M0 150 L120 96 L210 128 L330 52 L420 104 L540 70 L640 118 L760 40 L880 110 L990 76 L1100 120 L1220 58 L1330 104 L1440 80 V220 H0 Z"
          fill="#7a2e1d"
          opacity="0.55"
        />
        {/* nieve en las cumbres altas */}
        <path d="M330 52 L352 66 L340 64 L326 70 L316 62 Z M760 40 L786 58 L770 55 L754 62 L744 52 Z M1220 58 L1242 72 L1228 70 L1212 76 L1204 68 Z" fill="#fffaf2" opacity="0.35" />
        <path
          d="M0 186 L160 132 L280 164 L420 116 L560 170 L700 128 L840 176 L980 134 L1120 172 L1260 126 L1440 168 V220 H0 Z"
          fill="#5c2316"
        />
      </svg>

      {/* Llama: entra caminando sobre el muro */}
      <div className="g2-llama absolute bottom-[54px] h-28 w-24 md:h-36 md:w-32">
        <Llama className="g2-llama-cuerpo h-full w-full drop-shadow-[0_6px_6px_rgb(0_0_0/0.35)]" />
      </div>

      {/* Olla de barro humeante, apoyada en el muro */}
      <OllaVapor className="absolute bottom-[50px] right-[6%] hidden h-44 w-44 lg:block xl:right-[10%] xl:h-52 xl:w-52" />

      {/* Muro inca de piedras encajadas */}
      <svg className="block h-14 w-full">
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
    </div>
  )
}
