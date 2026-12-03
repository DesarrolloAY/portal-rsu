import OllaVapor from './OllaVapor'

/**
 * Base de la portada: los Apus al atardecer y la olla de barro humeante.
 * (El muro inca y la llama van en la franja pegada abajo: CaminoLlama.jsx.)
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

      {/* Olla de barro humeante sobre la ladera */}
      <OllaVapor className="absolute bottom-2 right-[6%] hidden h-44 w-44 lg:block xl:right-[10%] xl:h-52 xl:w-52" />
    </div>
  )
}
