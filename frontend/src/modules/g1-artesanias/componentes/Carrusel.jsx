import { useState } from 'react'
import Icono from './Icono'
import { Foto } from './Ui'

/** Carrusel de fotos del detalle de producto. imagenes: [{ url_imagen, texto_alternativo }] */
export default function Carrusel({ imagenes = [], nombre }) {
  const [actual, setActual] = useState(0)
  const total = imagenes.length

  if (total === 0) {
    return <div className="carrusel"><div className="principal"><Foto src={null} /></div></div>
  }

  const ir = (i) => setActual((i + total) % total)
  const img = imagenes[actual]

  return (
    <section className="carrusel" aria-label={`Fotos de ${nombre}`}>
      <div className="principal">
        <img key={img.url_imagen} src={img.url_imagen} alt={`${img.texto_alternativo || nombre}, foto ${actual + 1} de ${total}`} />
      </div>
      {total > 1 && (
        <>
          <span className="contador-fotos" aria-live="polite">{actual + 1} / {total}</span>
          <button type="button" className="flecha izq" onClick={() => ir(actual - 1)} aria-label="Foto anterior"><Icono nombre="izquierda" /></button>
          <button type="button" className="flecha der" onClick={() => ir(actual + 1)} aria-label="Foto siguiente"><Icono nombre="derecha" /></button>
          <div className="miniaturas">
            {imagenes.map((im, i) => (
              <button key={im.url_imagen} type="button" onClick={() => ir(i)} aria-current={i === actual} aria-label={`Ver foto ${i + 1}`}>
                <img src={im.url_imagen} alt="" />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
