import { useEffect, useState } from 'react'

const PASOS = [1, 1.15, 1.3, 1.5]
const CLAVE = 'g6_zoom_v1'
const inicial = () => { try { const n = Number(localStorage.getItem(CLAVE)); return PASOS.includes(n) ? n : 1 } catch { return 1 } }

/**
 * Letra grande para todo el módulo: envuelve las páginas del G6 y las amplía con `zoom`
 * (no cambia el tamaño base del portal ni toca el núcleo). Se recuerda entre visitas.
 */
export function useTamanoLetra() {
  const [zoom, setZoom] = useState(inicial)
  useEffect(() => { try { localStorage.setItem(CLAVE, String(zoom)) } catch { /* sin almacenamiento */ } }, [zoom])
  const i = PASOS.indexOf(zoom)
  return { zoom, mas: () => setZoom(PASOS[Math.min(i + 1, PASOS.length - 1)]), menos: () => setZoom(PASOS[Math.max(i - 1, 0)]), normal: () => setZoom(1), i }
}

export function BarraTamano({ t }) {
  const b = 'min-h-11 min-w-12 rounded-xl border-2 border-stone-300 bg-white px-3 font-extrabold hover:border-stone-500 disabled:opacity-40'
  return (
    <div className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-end gap-2 px-4 py-2">
        <span className="mr-1 text-base font-bold text-stone-600">Tamaño de letra</span>
        <button type="button" className={`${b} text-base`} onClick={t.menos} disabled={t.i === 0} aria-label="Letra más pequeña">A−</button>
        <button type="button" className={`${b} text-lg`} onClick={t.normal} disabled={t.zoom === 1} aria-label="Letra normal">A</button>
        <button type="button" className={`${b} text-2xl leading-none`} onClick={t.mas} disabled={t.i === PASOS.length - 1} aria-label="Letra más grande">A+</button>
      </div>
    </div>
  )
}
