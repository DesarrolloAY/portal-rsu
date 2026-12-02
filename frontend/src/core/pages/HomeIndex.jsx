import { Link } from 'react-router'
import CatalogoGrid from '../components/CatalogoGrid'
import { useApi } from '../components/useApi'
import { MODULOS } from '../config/modulos'

const PILARES = [
  { icono: '🤝', titulo: 'Compra directa y justa', texto: 'Tu pedido llega al WhatsApp del emprendedor. El portal no cobra comisiones ni intermedia el pago.' },
  { icono: '🛡️', titulo: 'Datos protegidos', texto: 'Solo mostramos lo que cada emprendedor autorizó por escrito (Ley N.° 29733). No pedimos DNI ni direcciones.' },
  { icono: '✅', titulo: 'Acompañamiento RSU', texto: 'Estudiantes de la Universidad Andina del Cusco capacitan y verifican cada emprendimiento.' },
]

/** Portada institucional: galería de los 6 negocios, catálogo destacado y confianza RSU. */
export default function HomeIndex() {
  const bloquesApi = useApi('/core/bloques')
  const destacados = useApi('/core/catalogo?por_pagina=8')

  // Si el backend aún no responde, la galería se muestra igual con los datos locales.
  const conteos = Object.fromEntries((bloquesApi.datos?.bloques || []).map((b) => [b.slug, b]))

  return (
    <div>
      <section className="relative overflow-hidden bg-terracota-900 text-white">
        <div aria-hidden className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'repeating-linear-gradient(45deg, #f2c14e 0 12px, transparent 12px 36px), repeating-linear-gradient(-45deg, #9c3d24 0 12px, transparent 12px 36px)',
        }} />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-14 md:grid-cols-[1.3fr_1fr] md:py-20">
          <div>
            <p className="inline-block rounded-full bg-maiz-400 px-4 py-1 text-sm font-extrabold text-terracota-900">
              Responsabilidad Social Universitaria · UAC 2026-II
            </p>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight md:text-6xl">
              Emprende Digital <span className="text-maiz-400">Adulto Mayor</span>
            </h1>
            <p className="mt-5 max-w-xl text-xl text-white/90">
              28 emprendimientos de adultos mayores del Cusco en una sola vitrina. Elige un negocio,
              arma tu pedido y conversa directamente con quien lo hace a mano.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#negocios" className="rounded-2xl bg-maiz-400 px-6 py-3.5 text-lg font-extrabold text-terracota-900 hover:bg-maiz-500">
                Ver los negocios
              </a>
              <a href="#confianza" className="rounded-2xl px-6 py-3.5 text-lg font-bold ring-2 ring-white/60 hover:bg-white/10">
                ¿Cómo funciona?
              </a>
            </div>
          </div>
          <ol className="grid content-center gap-3 text-lg" aria-label="Cómo comprar">
            {['Explora sin registrarte', 'Agrega al carrito', 'Envía tu pedido por WhatsApp', 'Acuerda pago y entrega'].map((paso, i) => (
              <li key={paso} className="flex items-center gap-4 rounded-2xl bg-white/10 px-5 py-3 backdrop-blur">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-maiz-400 font-extrabold text-terracota-900">{i + 1}</span>
                {paso}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="negocios" className="mx-auto max-w-7xl scroll-mt-32 px-4 py-14">
        <h2 className="font-display text-3xl font-extrabold md:text-4xl">Nuestros negocios</h2>
        <p className="mt-2 text-lg text-stone-600">Seis rubros, un mismo propósito: que el talento de nuestros mayores llegue más lejos.</p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {MODULOS.map((m) => {
            const datos = conteos[m.slug]
            return (
              <Link
                key={m.slug}
                to={`/${m.slug}`}
                className={`group relative flex min-h-72 flex-col pt-28 justify-end overflow-hidden rounded-[2rem] p-6 text-white shadow-lg transition hover:-translate-y-1 hover:shadow-2xl`}
                style={{ background: `linear-gradient(160deg, ${m.color} 0%, ${m.color}cc 45%, #2b211c 100%)` }}
              >
                {datos?.imagen_portada && (
                  <img src={datos.imagen_portada} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-luminosity transition group-hover:scale-105" />
                )}
                <span aria-hidden className={`absolute right-5 top-4 transition group-hover:rotate-6 group-hover:scale-110 text-7xl`}>{m.emoji}</span>
                <span className="relative text-sm font-extrabold uppercase tracking-wider text-white/80">{m.codigo} · {m.nombre}</span>
                <h3 className="relative mt-1 font-display text-2xl font-extrabold md:text-3xl">{m.comercial}</h3>
                <p className="relative mt-1 text-white/90">{m.lema}</p>
                <span className="relative mt-4 flex items-center justify-between text-sm font-bold">
                  <span>
                    {datos ? `${datos.emprendedores} emprendedores · ${datos.productos} productos` : 'Conoce sus productos'}
                  </span>
                  <span className="rounded-full bg-white px-4 py-1.5 text-tinta transition group-hover:bg-maiz-400">Entrar →</span>
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-6 font-display text-3xl font-extrabold">Recién publicados</h2>
          <CatalogoGrid
            items={destacados.datos?.data || []}
            cargando={destacados.cargando}
            error={destacados.error}
            vacio="Los emprendedores están preparando su catálogo. ¡Vuelve pronto!"
          />
        </div>
      </section>

      <section id="confianza" className="mx-auto max-w-7xl scroll-mt-32 px-4 py-14">
        <h2 className="font-display text-3xl font-extrabold">Un portal hecho con confianza</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {PILARES.map((p) => (
            <div key={p.titulo} className="rounded-3xl bg-white p-6 ring-1 ring-stone-200">
              <p className="text-4xl" aria-hidden>{p.icono}</p>
              <h3 className="mt-3 text-xl font-extrabold">{p.titulo}</h3>
              <p className="mt-2 text-stone-700">{p.texto}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
