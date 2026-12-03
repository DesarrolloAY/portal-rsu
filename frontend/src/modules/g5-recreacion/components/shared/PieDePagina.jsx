import CreditosFotos from './CreditosFotos'

/** Pie oscuro con las esquinas de arriba redondeadas. Sin `emprendedor`, es el de la red. */
export default function PieDePagina({ emprendedor, lema }) {
  const nombre = emprendedor?.negocio ?? 'Experiencias Vivas Cusco'
  return (
    <footer className="mt-8 rounded-t-[2rem] bg-noche text-[#f6e9df] sm:mt-12">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 pb-10 sm:px-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="font-serif text-[2.5rem] leading-[0.95] text-maiz uppercase sm:text-[3.25rem]">{nombre}</p>
          <p className="mt-4 max-w-sm text-[#f6e9df]/80">
            {lema ?? 'Turismo rural comunitario del Valle Sur de Cusco. Reservas y pedidos directo con las familias.'}
          </p>
        </div>
        {emprendedor && (
          <dl className="space-y-4">
            <div>
              <dt className="text-sm font-semibold tracking-[0.04em] text-maiz uppercase">Dirección</dt>
              <dd className="mt-0.5">{emprendedor.direccion}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold tracking-[0.04em] text-maiz uppercase">Horario</dt>
              <dd className="mt-0.5">{emprendedor.horario}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold tracking-[0.04em] text-maiz uppercase">Teléfono</dt>
              <dd className="mt-0.5 tabular-nums">{emprendedor.telefono_visible}</dd>
            </div>
          </dl>
        )}
      </div>
      <p className="mx-auto max-w-6xl border-t border-white/15 px-5 py-5 text-sm text-[#f6e9df]/70 sm:px-8">
        © 2026 {nombre}. Parte de la red Experiencias Vivas Cusco.
      </p>
      <CreditosFotos oscuro />
    </footer>
  )
}
