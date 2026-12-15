import { useState } from 'react'
import { Link } from 'react-router'
import { erroresCampos, g1, RAIZ } from '../api'
import Icono from '../componentes/Icono'
import { Aviso, BotonConfirmar, Campo, Cargando, useDatos } from '../componentes/Ui'

/** Categorías del marketplace y materiales del bloque. */
export default function Categorias() {
  const { datos, error, cargando, setDatos } = useDatos(() => g1('/admin/categorias'), [])
  const [nueva, setNueva] = useState('')
  const [material, setMaterial] = useState('')
  const [editando, setEditando] = useState(null)
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState(null)

  const enviar = async (ruta, method, body, texto, limpiar) => {
    setErrores({})
    try {
      setDatos(await g1(ruta, { method, body }))
      setAviso({ tipo: 'exito', texto })
      limpiar?.()
    } catch (e) {
      setErrores(erroresCampos(e))
      setAviso({ tipo: 'error', texto: e.message })
    }
  }

  if (cargando) return <div className="pagina"><Cargando /></div>

  return (
    <div className="pagina" style={{ maxWidth: 900 }}>
      <Link to={`${RAIZ}/panel`} className="volver"><Icono nombre="izquierda" /> Volver al panel</Link>
      <h1>Categorías y materiales</h1>
      <Aviso tipo="error">{error?.message}</Aviso>
      {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}

      <section className="tarjeta" style={{ marginBottom: '1.25rem' }}>
        <h2>Categorías del marketplace</h2>
        <form className="fila-item" onSubmit={(e) => { e.preventDefault(); enviar('/admin/categorias', 'POST', { nombre: nueva }, 'Categoría agregada.', () => setNueva('')) }}>
          <div className="datos">
            <Campo id="nueva" etiqueta="Nueva categoría" error={errores.nombre}>
              <input id="nueva" type="text" value={nueva} onChange={(e) => setNueva(e.target.value)} placeholder="Por ejemplo: Platería" />
            </Campo>
          </div>
          <button type="submit" className="boton"><Icono nombre="mas" /> Agregar</button>
        </form>
        <div className="lista">
          {(datos?.categorias || []).map((c) => (
            <div key={c.id_categoria} className="fila-item" style={{ borderTop: '1px solid var(--borde)', paddingTop: '0.75rem' }}>
              {editando?.id === c.id_categoria ? (
                <form className="datos fila-item" onSubmit={(e) => { e.preventDefault(); enviar(`/admin/categorias/${c.id_categoria}`, 'PUT', { nombre: editando.nombre, activo: editando.activo }, 'Categoría guardada.', () => setEditando(null)) }}>
                  <input aria-label="Nombre de la categoría" className="datos" type="text" value={editando.nombre} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} style={{ minHeight: 44, padding: '0 0.75rem', borderRadius: 10, border: '1px solid var(--borde-campo)', font: 'inherit' }} />
                  <label className="opcion" style={{ padding: '0.5rem 0.75rem' }}>
                    <input type="checkbox" checked={editando.activo} onChange={(e) => setEditando({ ...editando, activo: e.target.checked })} />
                    <span><strong>Activa</strong></span>
                  </label>
                  <button type="submit" className="boton boton-chico">Guardar</button>
                  <button type="button" className="boton boton-secundario boton-chico" onClick={() => setEditando(null)}>Cancelar</button>
                </form>
              ) : (
                <>
                  <div className="datos">
                    <strong>{c.nombre}</strong> {Number(c.activo) !== 1 && <span className="etiqueta-estado estado-gris">Desactivada</span>}
                    <div className="texto-2">{c.total_productos} producto(s)</div>
                  </div>
                  <button type="button" className="boton boton-secundario boton-chico" onClick={() => setEditando({ id: c.id_categoria, nombre: c.nombre, activo: Number(c.activo) === 1 })}>Editar</button>
                  {c.total_productos === 0 && (
                    <BotonConfirmar className="boton boton-peligro boton-chico" pregunta={`¿Borrar la categoría "${c.nombre}"?`} onConfirmar={() => enviar(`/admin/categorias/${c.id_categoria}`, 'DELETE', undefined, 'Categoría borrada.')} textoSi="Sí, borrar">Borrar</BotonConfirmar>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="tarjeta">
        <h2>Materiales</h2>
        <p className="texto-2">Se eligen al publicar cada producto.</p>
        <div className="chips-materiales" style={{ marginBottom: '1rem' }}>
          {(datos?.materiales || []).map((m) => <span key={m.id_material} className="chip-dato">{m.nombre}</span>)}
        </div>
        <form className="fila-item" onSubmit={(e) => { e.preventDefault(); enviar('/admin/materiales', 'POST', { nombre: material }, 'Material agregado.', () => setMaterial('')) }}>
          <div className="datos">
            <Campo id="material" etiqueta="Nuevo material" error={errores.nombre && material ? errores.nombre : null}>
              <input id="material" type="text" value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="Por ejemplo: Pan de oro" />
            </Campo>
          </div>
          <button type="submit" className="boton"><Icono nombre="mas" /> Agregar</button>
        </form>
      </section>
    </div>
  )
}
