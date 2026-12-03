/**
 * Llama cusqueña de perfil (mirando a la derecha) con manta tejida y pompones en las orejas.
 * Las patas están en grupos separados para animar el paso (ver .g2-pata en g2.css).
 * Decorativa: aria-hidden.
 */
export default function Llama({ className = '' }) {
  const lana = 'var(--color-crema)'
  const sombra = '#e9dcc8'
  return (
    <svg viewBox="-4 -16 124 140" className={className} aria-hidden="true" focusable="false">
      {/* patas traseras y delanteras del lado lejano (más oscuras) */}
      <g className="g2-pata g2-pata-b" fill="none" stroke={sombra} strokeWidth="7" strokeLinecap="round">
        <line x1="40" y1="74" x2="40" y2="116" />
      </g>
      <g className="g2-pata g2-pata-a" fill="none" stroke={sombra} strokeWidth="7" strokeLinecap="round">
        <line x1="80" y1="74" x2="80" y2="116" />
      </g>

      {/* cola */}
      <path d="M32 54c-9-3-12 7-5 11" fill="none" stroke={lana} strokeWidth="7" strokeLinecap="round" />
      {/* cuerpo */}
      <path d="M28 62c0-14 16-18 32-16h22c10 0 14 8 12 18-2 12-14 16-30 16H42c-10 0-14-8-14-18z" fill={lana} />
      {/* cuello y cabeza */}
      <path d="M78 54c2-14 4-28 6-40h12c0 14-2 28-4 44z" fill={lana} />
      <path d="M84 6c2-6 14-6 20 0l8 4c2 4-2 8-8 8H92c-6 0-10-6-8-12z" fill={lana} />
      {/* orejas con pompones rojos */}
      <path d="M88 4l-3-12 7 9z" fill={lana} />
      <path d="M95 2l2-12 4 11z" fill={lana} />
      <circle cx="85" cy="-9" r="3.5" fill="#b22222" />
      <circle cx="97.5" cy="-11" r="3.5" fill="#e0a91f" />
      {/* ojo y hocico */}
      <circle cx="100" cy="8" r="1.8" fill="#2b211c" />
      <path d="M108 13h3" stroke="#2b211c" strokeWidth="1.5" strokeLinecap="round" />

      {/* manta tejida (franjas andinas) */}
      <path d="M46 45h28l2 22H44z" fill="#b22222" />
      <path d="M45 51h30M44.6 57h30.8M44.3 62h31.4" stroke="#f2c14e" strokeWidth="2" />
      <path d="M46 54l3-2 3 2 3-2 3 2 3-2 3 2 3-2 3 2 3-2 3 2" fill="none" stroke="#2e7d6b" strokeWidth="1.6" />
      <path d="M44 67h32" stroke="#f2c14e" strokeWidth="1" strokeDasharray="2 2" />

      {/* patas del lado cercano */}
      <g className="g2-pata g2-pata-a" fill="none" stroke={lana} strokeWidth="7" strokeLinecap="round">
        <line x1="46" y1="74" x2="46" y2="116" />
      </g>
      <g className="g2-pata g2-pata-b" fill="none" stroke={lana} strokeWidth="7" strokeLinecap="round">
        <line x1="86" y1="72" x2="86" y2="116" />
      </g>
    </svg>
  )
}
