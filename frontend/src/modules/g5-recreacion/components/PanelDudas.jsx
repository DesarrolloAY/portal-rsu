import { useState } from 'react'
import { Filtros, Vacio } from './comunes'
import { enlaceWhatsApp, g5, haceCuanto } from '../lib'

export default function PanelDudas({ datos, setDatos, base, esAdmin, avisar }) {
  const [filtro, setFiltro] = useState('no_leido')
  const lista = datos.consultas.filter((c) => (filtro === 'no_leido' ? c.estado_atencion === 'no_leido' : c.estado_atencion !== 'no_leido'))

  async function marcar(c, estado) {
    try {
      const r = await g5(`${base}/consultas/${c.id_consulta}`, { method: 'PATCH', body: { estado_atencion: estado } })
      setDatos((d) => ({ ...d, consultas: d.consultas.map((x) => (x.id_consulta === c.id_consulta ? r.consulta : x)) }))
    } catch (e) {
      avisar(e.message, true)
    }
  }

  return (
    <>
      <Filtros
        etiqueta="Filtrar dudas"
        valor={filtro}
        alCambiar={setFiltro}
        opciones={[
          { id: 'no_leido', texto: 'Sin responder', cantidad: datos.consultas.filter((c) => c.estado_atencion === 'no_leido').length },
          { id: 'respondidas', texto: 'Respondidas' },
        ]}
      />
      {lista.length ? (
        <ul className="grid gap-5 lg:grid-cols-2">
          {lista.map((c) => {
            const item = datos.catalogo.find((i) => i.id_catalogo === c.id_catalogo)
            const emp = datos.emprendedores.find((e) => e.id_emprendedor === c.id_emprendedor)
            return (
              <li key={c.id_consulta} className="g5-tarjeta flex flex-col p-5">
                <p className="g5-tinta-2 text-sm font-semibold">
                  {haceCuanto(c.created_at)}{item && ` · sobre ${item.titulo}`}{esAdmin && emp && ` · ${emp.nombre_emprendimiento}`}
                </p>
                <p className="mt-1 text-xl font-bold">{c.remitente_nombre}</p>
                <p className="mt-2 text-lg">{c.mensaje_consulta}</p>
                <div className="mt-auto grid gap-3 pt-4 sm:grid-cols-2">
                  <a
                    className="g5-boton g5-whatsapp"
                    href={enlaceWhatsApp(c.remitente_telefono, `Hola ${c.remitente_nombre.split(' ')[0]}, sobre su consulta: `)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => c.estado_atencion === 'no_leido' && marcar(c, 'respondido_whatsapp')}
                  >
                    Responder por WhatsApp
                  </a>
                  {c.estado_atencion === 'no_leido' ? (
                    <button type="button" className="g5-boton-sec" onClick={() => marcar(c, 'respondido_web')}>Marcar respondida</button>
                  ) : (
                    <button type="button" className="g5-boton-sec" onClick={() => marcar(c, 'no_leido')}>Volver a pendientes</button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <Vacio texto={filtro === 'no_leido' ? 'No hay dudas por responder.' : 'Todavía no respondes ninguna duda.'} />
      )}
    </>
  )
}
