import { AlertTriangle, MessageCircle } from '../../vendor/iconos'
import Modal from '../ui/Modal'
import Boton from '../ui/Boton'
import { soles } from '../../lib/format'

/**
 * Último paso antes de salir a WhatsApp: resumen exacto, avisos pendientes
 * y el mensaje tal cual lo recibirá el emprendedor.
 */
export default function ConfirmacionWhatsApp({
  abierto,
  alCerrar,
  alEnviar,
  titulo,
  subtitulo,
  datos = [],
  lineas = [],
  total,
  etiquetaTotal = 'Total referencial',
  avisos = [],
  mensaje,
  enlace,
  destinatario,
}) {
  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={titulo}
      subtitulo={subtitulo}
      pie={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Boton variante="secundario" onClick={alCerrar}>
            Seguir editando
          </Boton>
          <Boton as="a" variante="whatsapp" href={enlace} target="_blank" rel="noopener noreferrer" onClick={alEnviar}>
            <MessageCircle className="size-[18px]" strokeWidth={1.75} />
            Abrir WhatsApp y enviar
          </Boton>
        </div>
      }
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 rounded-xl border border-linea bg-hoja p-4 text-[0.9375rem]">
        {datos.map(({ etiqueta, valor }) => (
          <div key={etiqueta} className="col-span-2 grid grid-cols-subgrid">
            <dt className="text-tinta-3">{etiqueta}</dt>
            <dd className="first-letter:uppercase">{valor}</dd>
          </div>
        ))}
      </dl>

      {lineas.length > 0 && (
        <div className="mt-4 rounded-xl border border-linea bg-hoja p-4">
          <ul className="space-y-2 text-[0.9375rem]">
            {lineas.map((l) => (
              <li key={l.catalogo_id} className="flex justify-between gap-4">
                <span>
                  <span className="text-tinta-3 tabular-nums">{l.cantidad} ×</span> {l.item.titulo}
                </span>
                <span className="shrink-0 tabular-nums">
                  {soles(l.cantidad * l.precio_unitario_historico)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-baseline justify-between border-t border-carbon/70 pt-3">
            <span className="font-medium">{etiquetaTotal}</span>
            <span className="text-2xl font-medium tabular-nums">{soles(total)}</span>
          </div>
        </div>
      )}

      {avisos.length > 0 && (
        <div className="mt-4 flex gap-3 rounded-xl border border-aviso/30 bg-hoja p-4 text-[0.9375rem] text-carbon">
          <AlertTriangle className="mt-0.5 size-[18px] shrink-0 text-aviso" />
          <ul className="space-y-1.5">
            {avisos.map((aviso) => (
              <li key={aviso}>{aviso}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-5 mb-2 text-sm text-tinta-3">
        Mensaje que recibirá {destinatario}
      </p>
      <div className="rounded-xl rounded-tr-[4px] bg-[#e2efe1] p-4 text-[0.9375rem] leading-relaxed whitespace-pre-wrap text-carbon shadow-[0_1px_1px_rgb(28_25_23/0.08)]">
        {mensaje}
      </div>
    </Modal>
  )
}
