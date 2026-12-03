/**
 * Olla de barro con vapor: el momento de entrada de la vitrina de Gastronomía.
 * El vapor se dibuja y sube UNA sola vez al cargar (ver .g2-vapor en g2.css); luego queda quieto.
 * Es decorativa: aria-hidden.
 */
export default function OllaVapor({ className = '' }) {
  return (
    <svg viewBox="0 0 200 200" className={`g2-olla ${className}`} aria-hidden="true" focusable="false">
      <g className="g2-vapor" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
        <path d="M70 92c-12-14 12-22 0-38s10-24 4-34" />
        <path d="M100 88c-12-14 12-22 0-38s10-24 4-34" />
        <path d="M130 92c-12-14 12-22 0-38s10-24 4-34" />
      </g>
      <g className="g2-olla-cuerpo">
        {/* asas */}
        <path d="M34 120c-14 0-18 16-4 18" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
        <path d="M166 120c14 0 18 16 4 18" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
        {/* borde y cuerpo de barro */}
        <rect x="26" y="104" width="148" height="14" rx="7" fill="currentColor" />
        <path d="M36 118h128c-2 38-28 60-64 60s-62-22-64-60z" fill="currentColor" opacity="0.85" />
        {/* franja decorativa del barro cocido */}
        <path d="M44 138h112" stroke="#7a2e1d" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
        <path d="M58 152l8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8" fill="none" stroke="#7a2e1d" strokeWidth="3" strokeLinejoin="round" opacity="0.45" />
      </g>
    </svg>
  )
}
