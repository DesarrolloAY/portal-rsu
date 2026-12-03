import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../../core/api/client'
import { ESTADOS_PEDIDO, fechaHora, g1, RAIZ, soles } from '../api'
import Icono from '../componentes/Icono'
import { Aviso, Cargando, Estado, useDatos } from '../componentes/Ui'

const FILTROS = [['', 'Todos'], ['enviado_whatsapp', 'Enviados'], ['confirmado', 'Confirmados'], ['entregado', 'Entregados'], ['cancelado', 'Cancelados']]
const SIGUIENTE = {
  enviado_whatsapp: [['confirmado', 'Marcar confirmado'], ['cancelado', 'Cancelar']],
  confirmado: [['entregado', 'Marcar entregado'], ['cancelado', 'Cancelar']],
}

/** Pedidos que los clientes enviaron por WhatsApp a los artesanos del bloque. */
export default function Pedidos() {
  const [estado, setEstado] = useState('')
  const [pagina, setPagina] = useState(1)
  const [aviso, setAviso] = useState(null)
  const { datos, error, cargando, recargar } = useDatos(() => {
    const p = new URLSearchParams({ page: String(pagina) })
    if (estado) p.set('estado', estado)
    return g1(`/admin/pedidos?${p}`)
  }, [estado, pagina])

  const cambiar = async (id, nuevo) => {
    try {
      // Ruta del núcleo: registra el cambio en el historial del pedido.
      await api(`/core/pedidos/${id}/estado`, { method: 'PATCH', body: { estado: nuevo } })
      setAviso({ tipo: 'exito', texto: 'Estado actualizado.' })
      recargar()
    } catch (e) {
      setAviso({ tipo: 'error', texto: e.message })
    }
  }

  return (
    <div className="pagina">
      <Link to={`${RAIZ}/panel`} className="volver"><Icono nombre="izquierda" /> Volver al panel</Link>
      <h1>Pedidos</h1>
      <p className="texto-2">El cliente envía su pedido por WhatsApp al artesano. Aquí se registra lo que acordaron.</p>
      <div className="chips">
        {FILTROS.map(([v, t]) => (
          <button key={v} type="button" className="chip" aria-pressed={estado === v} onClick={() => { setEstado(v); setPagina(1) }}>{t}</button>
        ))}
      </div>
      {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}
      {cargando && <Cargando />}
      <Aviso tipo="error">{error?.message}</Aviso>
      {datos && datos.data.length === 0 && <div className="tarjeta vacio"><p>No hay pedidos con este filtro.</p></div>}

      <div className="lista">
        {(datos?.data || []).map((p) => (
          <article key={p.id_pedido} className="tarjeta">
            <div className="encabezado" style={{ marginBottom: '0.5rem' }}>
              <div>
                <strong style={{ fontSize: '1.1rem' }}>{p.codigo}</strong>
                <div className="texto-2">{fechaHora(p.created_at)} · para {p.nombre_publico}</div>
              </div>
              <Estado mapa={ESTADOS_PEDIDO} estado={p.estado} />
            </div>
            <p style={{ marginBottom: '0.4rem' }}>
              Cliente: <strong>{p.nombre_cliente}</strong>
              {p.telefono_cliente && <> · <a href={`https://wa.me/51${p.telefono_cliente}`} target="_blank" rel="noreferrer">{p.telefono_cliente}</a></>}
            </p>
            <ul style={{ margin: '0 0 0.5rem' }}>
              {p.detalles.map((d, i) => <li key={i}>{d.cantidad} × {d.nombre} — {soles(d.subtotal)}</li>)}
            </ul>
            <p className="precio" style={{ marginBottom: 0 }}>Total: {soles(p.total)}</p>
            {p.notas_cliente && <p className="texto-2" style={{ marginTop: '0.4rem' }}>Notas: {p.notas_cliente}</p>}
            {SIGUIENTE[p.estado] && (
              <div className="botones" style={{ marginBottom: 0 }}>
                {SIGUIENTE[p.estado].map(([v, t]) => (
                  <button key={v} type="button" className={`boton boton-chico ${v === 'cancelado' ? 'boton-peligro' : ''}`} onClick={() => cambiar(p.id_pedido, v)}>{t}</button>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {datos && datos.last_page > 1 && (
        <div className="botones" style={{ justifyContent: 'center' }}>
          <button type="button" className="boton boton-secundario" disabled={pagina <= 1} onClick={() => setPagina((x) => x - 1)}>Anterior</button>
          <span style={{ alignSelf: 'center' }}>Página {datos.current_page} de {datos.last_page}</span>
          <button type="button" className="boton boton-secundario" disabled={pagina >= datos.last_page} onClick={() => setPagina((x) => x + 1)}>Siguiente</button>
        </div>
      )}
    </div>
  )
}
